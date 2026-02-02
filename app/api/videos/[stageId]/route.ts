import { NextRequest, NextResponse } from "next/server"
import { storage } from "../../../../lib/storage"
import { createReadStream, statSync } from "fs"
import { Readable } from "stream"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ stageId: string }> },
) {
  const { stageId } = await params
  const stage = await storage.getStage(Number(stageId))

  if (!stage) {
    return NextResponse.json({ error: "Stage not found" }, { status: 404 })
  }

  // Try local file first
  if (stage.localVideoPath) {
    try {
      const stat = statSync(stage.localVideoPath)
      const range = request.headers.get("range")

      if (range) {
        const parts = range.replace(/bytes=/, "").split("-")
        const start = parseInt(parts[0], 10)
        const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1
        const chunkSize = end - start + 1

        const stream = createReadStream(stage.localVideoPath, { start, end })
        const webStream = Readable.toWeb(stream) as ReadableStream

        return new Response(webStream, {
          status: 206,
          headers: {
            "Content-Range": `bytes ${start}-${end}/${stat.size}`,
            "Accept-Ranges": "bytes",
            "Content-Length": String(chunkSize),
            "Content-Type": "video/mp4",
          },
        })
      }

      const stream = createReadStream(stage.localVideoPath)
      const webStream = Readable.toWeb(stream) as ReadableStream

      return new Response(webStream, {
        headers: {
          "Content-Length": String(stat.size),
          "Content-Type": "video/mp4",
          "Accept-Ranges": "bytes",
        },
      })
    } catch {
      // Local file missing, fall through to redirect
    }
  }

  // Fallback to remote URL
  if (stage.resultUrl) {
    return NextResponse.redirect(stage.resultUrl)
  }

  return NextResponse.json({ error: "No video available" }, { status: 404 })
}
