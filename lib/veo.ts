import { GoogleGenAI } from "@google/genai"
import { AppError } from "./errors"
import { logger } from "./logger"

const POLL_INTERVAL_MS = 10_000

export async function generateVeoVideo(
  prompt: string,
  apiKey: string,
  _previousVideoUrl?: string,
  signal?: AbortSignal,
): Promise<string> {
  // Mock mode for testing
  if (apiKey.startsWith("mock_") || apiKey === "test" || apiKey === "test_key") {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => resolve(), 5000)
      signal?.addEventListener("abort", () => {
        clearTimeout(timer)
        reject(new DOMException("Aborted", "AbortError"))
      })
    })
    return "https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-water-1164-large.mp4"
  }

  try {
    const ai = new GoogleGenAI({ apiKey })

    let operation = await ai.models.generateVideos({
      model: "veo-3.1-generate-preview",
      prompt,
    })

    // Poll until complete
    while (!operation.done) {
      if (signal?.aborted) {
        throw new DOMException("Aborted", "AbortError")
      }

      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => resolve(), POLL_INTERVAL_MS)
        signal?.addEventListener("abort", () => {
          clearTimeout(timer)
          reject(new DOMException("Aborted", "AbortError"))
        })
      })

      operation = await ai.operations.getVideosOperation({ operation })
    }

    const video = operation.response?.generatedVideos?.[0]?.video
    if (video) {
      // The video object has a uri property with the download URL
      const uri = (video as { uri?: string }).uri
      if (uri) return uri
    }

    logger.warn("Unexpected Veo response structure", {
      hasResponse: !!operation.response,
      hasVideos: !!operation.response?.generatedVideos,
    })

    throw new AppError(
      "Received response but could not extract video URL",
      502,
      "VEO_PARSE_ERROR",
    )
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === "AbortError") throw error
    if (error instanceof AppError) throw error
    const errMsg = error instanceof Error ? error.message : String(error)
    throw new AppError(
      errMsg || "Failed to generate video",
      502,
      "VEO_API_ERROR",
    )
  }
}
