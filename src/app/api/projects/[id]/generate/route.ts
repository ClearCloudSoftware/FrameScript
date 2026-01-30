import { NextResponse } from "next/server"
import { withErrorHandling } from "../../../../../lib/api-utils"
import { extractApiKey } from "../../../../../lib/api-key"
import { storage } from "../../../../../lib/storage"
import { processGeneration } from "../../../../../lib/generation"
import { NotFoundError } from "../../../../../lib/errors"
import { logger } from "../../../../../lib/logger"

export const POST = withErrorHandling(async (request, { params }) => {
  const { id } = await params
  const projectId = Number(id)
  const apiKey = extractApiKey(request)

  const project = await storage.getProject(projectId)
  if (!project) {
    throw new NotFoundError("Project")
  }

  await storage.updateProjectStatus(projectId, "processing")

  processGeneration(projectId, apiKey).catch((err: unknown) => {
    const errMsg = err instanceof Error ? err.message : String(err)
    logger.error("Generation process failed", { projectId, error: errMsg })
  })

  return NextResponse.json({ message: "Generation started" }, { status: 202 })
})
