"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useEventSource } from "@/src/hooks/use-event-source"
import { api } from "@/src/lib/api-contracts"

export function SSESubscriber() {
  const queryClient = useQueryClient()

  useEventSource("/api/events", (eventType: string) => {
    if (
      eventType === "stage_update" ||
      eventType === "generation_complete" ||
      eventType === "generation_failed"
    ) {
      queryClient.invalidateQueries({ queryKey: [api.projects.list.path] })
      queryClient.invalidateQueries({ queryKey: [api.projects.get.path] })
    }
  })

  return null
}
