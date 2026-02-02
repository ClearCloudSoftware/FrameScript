"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { api } from "../lib/api-contracts"

export function useSettings() {
  return useQuery({
    queryKey: [api.settings.get.path],
    queryFn: async () => {
      const res = await fetch(api.settings.get.path)
      if (!res.ok) throw new Error("Failed to fetch settings")
      return res.json() as Promise<{ hasApiKey: boolean }>
    },
  })
}

export function useSaveApiKey() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (apiKey: string) => {
      const res = await fetch(api.settings.update.path, {
        method: api.settings.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.message || "Failed to save API key")
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.settings.get.path] })
      toast.success("API key saved")
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}
