import { NextResponse } from "next/server"
import { withErrorHandling } from "../../../../lib/api-utils"
import { storage } from "../../../../lib/storage"
import { NotFoundError } from "../../../../lib/errors"

export const GET = withErrorHandling(
  async (_request, { params }) => {
    const { id } = await params
    const project = await storage.getProject(Number(id))
    if (!project) throw new NotFoundError("Project")

    const stages = await storage.getProjectStages(project.id)
    return NextResponse.json({ project, stages })
  },
)

export const DELETE = withErrorHandling(
  async (_request, { params }) => {
    const { id } = await params
    await storage.deleteProject(Number(id))
    return new NextResponse(null, { status: 204 })
  },
)
