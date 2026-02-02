"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { api, buildUrl } from "../lib/api-contracts"
import type { CreateProjectRequest } from "../db/schema"

export function useProjects() {
  return useQuery({
    queryKey: [api.projects.list.path],
    queryFn: async () => {
      const res = await fetch(api.projects.list.path)
      if (!res.ok) throw new Error("Failed to fetch projects")
      return res.json()
    },
  })
}

export function useProject(id: string) {
  return useQuery({
    queryKey: [api.projects.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.projects.get.path, { id })
      const res = await fetch(url)
      if (res.status === 404) return null
      if (!res.ok) throw new Error("Failed to fetch project")
      return res.json()
    },
    enabled: !!id,
  })
}

export function useCreateProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateProjectRequest) => {
      const res = await fetch(api.projects.create.path, {
        method: api.projects.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.message || "Failed to create project")
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.projects.list.path] })
      toast.success("Project created")
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}

export function useDeleteProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.projects.delete.path, { id })
      const res = await fetch(url, { method: api.projects.delete.method })
      if (!res.ok) throw new Error("Failed to delete project")
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.projects.list.path] })
      toast.success("Project deleted")
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}

export function useDuplicateProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.projects.duplicate.path, { id })
      const res = await fetch(url, { method: api.projects.duplicate.method })
      if (!res.ok) throw new Error("Failed to duplicate project")
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.projects.list.path] })
      toast.success("Project duplicated")
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}

export function useGenerateProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.projects.generate.path, { id })
      const res = await fetch(url, {
        method: api.projects.generate.method,
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.message || "Failed to start generation")
      }
      return res.json()
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({
        queryKey: [api.projects.get.path, String(id)],
      })
      queryClient.invalidateQueries({ queryKey: [api.projects.list.path] })
      toast.success("Generation started")
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}

export function useRetryStage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (stageId: number) => {
      const url = buildUrl(api.stages.retry.path, { id: stageId })
      const res = await fetch(url, { method: api.stages.retry.method })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.message || "Failed to retry stage")
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.projects.get.path] })
      queryClient.invalidateQueries({ queryKey: [api.projects.list.path] })
      toast.success("Retry started")
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}

export function useCancelGeneration() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (stageId: number) => {
      const url = buildUrl(api.stages.cancel.path, { id: stageId })
      const res = await fetch(url, { method: api.stages.cancel.method })
      if (!res.ok) throw new Error("Failed to cancel generation")
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.projects.get.path] })
      queryClient.invalidateQueries({ queryKey: [api.projects.list.path] })
      toast.success("Generation cancelled")
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}

export function useUpdateStage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, prompt }: { id: number; prompt: string }) => {
      const url = buildUrl(api.stages.update.path, { id })
      const res = await fetch(url, {
        method: api.stages.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.message || "Failed to update stage")
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.projects.get.path] })
      toast.success("Stage updated")
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}
