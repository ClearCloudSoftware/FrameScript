import { addClient, removeClient, getSnapshot } from "../../../lib/sse"

export const dynamic = "force-dynamic"

const encoder = new TextEncoder()
const HEARTBEAT_INTERVAL = 30_000

export async function GET(): Promise<Response> {
  let heartbeatTimer: ReturnType<typeof setInterval> | undefined
  let controller: ReadableStreamDefaultController | undefined

  const stream = new ReadableStream({
    start(ctrl) {
      controller = ctrl
      addClient(ctrl)

      // Send snapshot of active generations on connect
      const snapshot = getSnapshot()
      ctrl.enqueue(
        encoder.encode(`event: snapshot\ndata: ${JSON.stringify(snapshot)}\n\n`),
      )

      // Heartbeat to keep connection alive
      heartbeatTimer = setInterval(() => {
        try {
          ctrl.enqueue(encoder.encode(": heartbeat\n\n"))
        } catch {
          if (heartbeatTimer) clearInterval(heartbeatTimer)
          removeClient(ctrl)
        }
      }, HEARTBEAT_INTERVAL)
    },
    cancel() {
      if (heartbeatTimer) clearInterval(heartbeatTimer)
      if (controller) removeClient(controller)
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  })
}
