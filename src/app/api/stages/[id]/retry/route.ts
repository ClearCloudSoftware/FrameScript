import { NextResponse } from "next/server"
import { withErrorHandling } from "../../../../../lib/api-utils"
import { extractApiKey } from "../../../../../lib/api-key"
import { storage } from "../../../../../lib/storage"
import { retryStageGeneration } from "../../../../../lib/generation"
import { NotFoundError, ValidationError } from "../../../../../lib/errors"
import { logger } from "../../../../../lib/logger"

export const POST = withErrorHandling(async (request, { params }) => {
  const { id } = await params
  const stageId = Number(id)
  const apiKey = extractApiKey(request)

  const stage = await storage.getStage(stageId)
  if (!stage) {
    throw new NotFoundError("Stage")
  }

  if (stage.status !== "failed" && stage.status !== "cancelled") {
    throw new ValidationError(
      "Only failed or cancelled stages can be retried",
    )
  }

  await storage.updateStageStatus(stageId, "processing")
  await storage.updateProjectStatus(stage.projectId, "processing")

  retryStageGeneration(
    stage.projectId,
    stageId,
    stage.prompt,
    stage.order,
    apiKey,
  ).catch((err: unknown) => {
    const errMsg = err instanceof Error ? err.message : String(err)
    logger.error("Retry generation failed", { stageId, error: errMsg })
  })

  return NextResponse.json({ message: "Retry started" }, { status: 202 })
})
