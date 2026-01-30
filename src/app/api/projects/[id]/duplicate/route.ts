import { NextResponse } from "next/server"
import { withErrorHandling } from "../../../../../lib/api-utils"
import { storage } from "../../../../../lib/storage"
import { NotFoundError } from "../../../../../lib/errors"

export const POST = withErrorHandling(
  async (_request, { params }) => {
    const { id } = await params
    const projectId = Number(id)
    const project = await storage.getProject(projectId)
    if (!project) throw new NotFoundError("Project")

    const newProject = await storage.duplicateProject(projectId)
    return NextResponse.json(newProject, { status: 201 })
  },
)
