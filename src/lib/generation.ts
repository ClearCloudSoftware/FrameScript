import { storage } from "./storage"
import { generateVeoVideo } from "./veo"
import { logger } from "./logger"

// Map of stage ID -> AbortController for in-flight generation cancellation
export const activeControllers = new Map<number, AbortController>()

export function determineProjectStatus(
  allStages: Array<{ status: string }>,
): string {
  const allComplete = allStages.every((s) => s.status === "completed")
  if (allComplete) return "completed"
  const anyFailed = allStages.some(
    (s) => s.status === "failed" || s.status === "cancelled",
  )
  if (anyFailed) return "failed"
  return "pending"
}

export async function processGeneration(
  projectId: number,
  apiKey: string,
): Promise<void> {
  try {
    const allStages = await storage.getProjectStages(projectId)
    let previousVideoUrl: string | undefined = undefined

    for (const stage of allStages) {
      if (stage.status === "completed") {
        previousVideoUrl = stage.resultUrl || undefined
        continue
      }

      await storage.updateStageStatus(stage.id, "processing")

      const controller = new AbortController()
      activeControllers.set(stage.id, controller)

      try {
        const url = await generateVeoVideo(
          stage.prompt,
          apiKey,
          previousVideoUrl,
          controller.signal,
        )
        activeControllers.delete(stage.id)

        // Race condition guard
        if (controller.signal.aborted) {
          break
        }

        await storage.updateStageStatus(stage.id, "completed", url)
        previousVideoUrl = url
      } catch (error: unknown) {
        activeControllers.delete(stage.id)
        const errMsg = error instanceof Error ? error.message : String(error)
        const errName = error instanceof Error ? error.name : ""

        if (errName === "AbortError") {
          await storage.updateStageStatus(stage.id, "cancelled")
        } else {
          await storage.updateStageStatus(stage.id, "failed", undefined, errMsg)
        }
        break // Partial completion: break instead of return
      }
    }

    // Determine project status from actual stage states
    const updatedStages = await storage.getProjectStages(projectId)
    const projectStatus = determineProjectStatus(updatedStages)
    await storage.updateProjectStatus(projectId, projectStatus)
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : String(error)
    logger.error("Generation process failed", {
      projectId,
      error: errMsg,
    })
    await storage.updateProjectStatus(projectId, "failed")
  }
}

export async function retryStageGeneration(
  projectId: number,
  stageId: number,
  prompt: string,
  order: number,
  apiKey: string,
): Promise<void> {
  try {
    // Find previous stage's result URL if not first stage
    let previousVideoUrl: string | undefined
    if (order > 0) {
      const allStages = await storage.getProjectStages(projectId)
      const prevStage = allStages.find((s) => s.order === order - 1)
      previousVideoUrl = prevStage?.resultUrl || undefined
    }

    const controller = new AbortController()
    activeControllers.set(stageId, controller)

    const url = await generateVeoVideo(
      prompt,
      apiKey,
      previousVideoUrl,
      controller.signal,
    )
    activeControllers.delete(stageId)

    if (controller.signal.aborted) return

    await storage.updateStageStatus(stageId, "completed", url)
  } catch (error: unknown) {
    activeControllers.delete(stageId)
    const errMsg = error instanceof Error ? error.message : String(error)
    const errName = error instanceof Error ? error.name : ""

    if (errName === "AbortError") {
      await storage.updateStageStatus(stageId, "cancelled")
    } else {
      await storage.updateStageStatus(stageId, "failed", undefined, errMsg)
    }
  } finally {
    const allStages = await storage.getProjectStages(projectId)
    const projectStatus = determineProjectStatus(allStages)
    await storage.updateProjectStatus(projectId, projectStatus)
  }
}
