"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useEventSource } from "@/hooks/use-event-source"
import { api } from "@/lib/api-contracts"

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
