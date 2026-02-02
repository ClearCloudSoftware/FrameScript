import { useEffect, useRef } from "react"

export function useEventSource(
  url: string,
  onMessage: (eventType: string, data: unknown) => void,
): void {
  const onMessageRef = useRef(onMessage)
  useEffect(() => {
    onMessageRef.current = onMessage
  })

  useEffect(() => {
    let disposed = false
    let es: EventSource | null = null
    let backoff = 1000
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null

    function connect() {
      if (disposed) return

      es = new EventSource(url)

      es.onopen = () => {
        backoff = 1000 // reset on successful connection
      }

      const eventTypes = [
        "snapshot",
        "stage_update",
        "generation_complete",
        "generation_failed",
      ] as const

      for (const eventType of eventTypes) {
        es.addEventListener(eventType, (e: MessageEvent) => {
          try {
            onMessageRef.current(eventType, JSON.parse(e.data))
          } catch {
            // ignore malformed messages
          }
        })
      }

      es.onerror = () => {
        es?.close()
        if (disposed) return
        reconnectTimer = setTimeout(() => {
          backoff = Math.min(backoff * 2, 30_000)
          connect()
        }, backoff)
      }
    }

    connect()

    return () => {
      disposed = true
      if (reconnectTimer) clearTimeout(reconnectTimer)
      es?.close()
    }
  }, [url])
}
