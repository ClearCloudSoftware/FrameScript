import { NextResponse } from "next/server"
import { withErrorHandling } from "../../../../lib/api-utils"
import { storage } from "../../../../lib/storage"
import { NotFoundError, ValidationError } from "../../../../lib/errors"

export const PATCH = withErrorHandling(async (request, { params }) => {
  const { id } = await params
  const stageId = Number(id)

  const body = await request.json()
  const { prompt } = body as { prompt?: string }

  if (!prompt || prompt.trim().length === 0) {
    throw new ValidationError("Prompt is required")
  }

  const stage = await storage.getStage(stageId)
  if (!stage) {
    throw new NotFoundError("Stage")
  }

  if (stage.status !== "pending" && stage.status !== "failed") {
    throw new ValidationError(
      "Only pending or failed stages can be edited",
    )
  }

  const updated = await storage.updateStagePrompt(stageId, prompt.trim())
  return NextResponse.json(updated)
})
