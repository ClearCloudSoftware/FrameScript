import { AppError } from "./errors"
import { logger } from "./logger"

export async function generateVeoVideo(
  prompt: string,
  apiKey: string,
  previousVideoUrl?: string,
  signal?: AbortSignal,
): Promise<string> {
  // Mock mode for testing
  if (apiKey.startsWith("mock_") || apiKey === "test") {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => resolve(), 5000)
      signal?.addEventListener("abort", () => {
        clearTimeout(timer)
        reject(new DOMException("Aborted", "AbortError"))
      })
    })
    return "https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-water-1164-large.mp4"
  }

  // Real Veo API call using x-goog-api-key header (not query parameter)
  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/veo-3.1-generate-preview:predict",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        signal,
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
        }),
      },
    )

    if (!response.ok) {
      throw new AppError(
        `Veo API error: ${response.status} ${response.statusText}`,
        response.status >= 500 ? 502 : response.status,
        "VEO_API_ERROR",
      )
    }

    const data = await response.json()

    if (data.videos && data.videos[0] && data.videos[0].uri) {
      return data.videos[0].uri
    }

    // Unexpected response structure - log for debugging (sanitized by logger)
    logger.warn("Unexpected Veo response structure", {
      hasVideos: !!data.videos,
      keys: Object.keys(data),
    })

    throw new AppError(
      "Received response but could not parse video URL",
      502,
      "VEO_PARSE_ERROR",
    )
  } catch (error: unknown) {
    if (error instanceof AppError) throw error
    const errMsg = error instanceof Error ? error.message : String(error)
    throw new AppError(
      errMsg || "Failed to generate video",
      502,
      "VEO_API_ERROR",
    )
  }
}
