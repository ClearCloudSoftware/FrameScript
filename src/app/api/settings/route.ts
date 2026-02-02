import { NextResponse } from "next/server"
import { withErrorHandling } from "../../../lib/api-utils"
import { storage } from "../../../lib/storage"
import { ValidationError } from "../../../lib/errors"

export const GET = withErrorHandling(async () => {
  const apiKey = await storage.getSetting("apiKey")
  return NextResponse.json({ hasApiKey: !!apiKey && apiKey.length > 0 })
})

export const PUT = withErrorHandling(async (request) => {
  const body = await request.json()
  const { apiKey } = body as { apiKey?: string }

  if (!apiKey || apiKey.trim().length === 0) {
    throw new ValidationError("API key is required")
  }

  await storage.setSetting("apiKey", apiKey.trim())
  return NextResponse.json({ success: true })
})
