import { NextResponse } from "next/server"
import { withErrorHandling } from "../../../lib/api-utils"
import { storage } from "../../../lib/storage"
import { api } from "../../../lib/api-contracts"
import { ValidationError } from "../../../lib/errors"

export const GET = withErrorHandling(async () => {
  const projects = await storage.getProjects()
  return NextResponse.json(projects)
})

export const POST = withErrorHandling(async (request: Request) => {
  const body = await request.json()
  const result = api.projects.create.input.safeParse(body)

  if (!result.success) {
    const fields: Record<string, string> = {}
    for (const issue of result.error.issues) {
      const key = issue.path.join(".") || "_root"
      fields[key] = issue.message
    }
    throw new ValidationError(result.error.issues[0].message, fields)
  }

  const input = result.data
  const project = await storage.createProject(
    {
      name: input.name || "Untitled Project",
      isMultistage: input.isMultistage,
    },
    input.stages,
  )
  return NextResponse.json(project, { status: 201 })
})
