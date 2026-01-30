import { NextResponse } from "next/server"
import { withErrorHandling } from "../../../../../lib/api-utils"
import { storage } from "../../../../../lib/storage"
import {
  activeControllers,
  determineProjectStatus,
} from "../../../../../lib/generation"
import { NotFoundError } from "../../../../../lib/errors"

export const POST = withErrorHandling(async (_request, { params }) => {
  const { id } = await params
  const stageId = Number(id)

  const stage = await storage.getStage(stageId)
  if (!stage) {
    throw new NotFoundError("Stage")
  }

  if (
    stage.status === "completed" ||
    stage.status === "failed" ||
    stage.status === "cancelled"
  ) {
    return NextResponse.json({ message: "Already finished" }, { status: 200 })
  }

  // Abort the current stage if processing
  if (stage.status === "processing") {
    const controller = activeControllers.get(stageId)
    if (controller) {
      controller.abort()
    }
  }

  // Cancel this stage and all downstream stages
  const allStages = await storage.getProjectStages(stage.projectId)
  for (const s of allStages) {
    if (
      s.order >= stage.order &&
      (s.status === "pending" || s.status === "processing")
    ) {
      if (s.status === "processing" && s.id !== stageId) {
        const controller = activeControllers.get(s.id)
        if (controller) {
          controller.abort()
        }
      }
      await storage.updateStageStatus(s.id, "cancelled")
    }
  }

  // Update project status
  const updatedStages = await storage.getProjectStages(stage.projectId)
  const projectStatus = determineProjectStatus(updatedStages)
  await storage.updateProjectStatus(stage.projectId, projectStatus)

  return NextResponse.json({ message: "Cancelled" }, { status: 200 })
})
