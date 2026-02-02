import type { SnapshotGeneration, SnapshotEvent } from "../shared/sse-types"

const clients = new Set<ReadableStreamDefaultController>()
const encoder = new TextEncoder()

// Active generations tracker for snapshot on reconnect
const activeGenerations = new Map<number, SnapshotGeneration>()

export function addClient(controller: ReadableStreamDefaultController): void {
  clients.add(controller)
}

export function removeClient(
  controller: ReadableStreamDefaultController,
): void {
  clients.delete(controller)
}

export function broadcast(event: string, data: unknown): void {
  const message = encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
  for (const client of clients) {
    try {
      client.enqueue(message)
    } catch {
      clients.delete(client)
    }
  }
}

export function trackGeneration(projectId: number): void {
  if (!activeGenerations.has(projectId)) {
    activeGenerations.set(projectId, { projectId, stages: [] })
  }
}

export function untrackGeneration(projectId: number): void {
  activeGenerations.delete(projectId)
}

export function updateStageInTracker(
  projectId: number,
  stageId: number,
  status: string,
  error?: string,
): void {
  const gen = activeGenerations.get(projectId)
  if (!gen) return

  const existing = gen.stages.find((s) => s.stageId === stageId)
  if (existing) {
    existing.status = status
    existing.error = error
  } else {
    gen.stages.push({ stageId, status, error })
  }
}

export function getSnapshot(): SnapshotEvent {
  return {
    type: "snapshot",
    generations: Array.from(activeGenerations.values()),
  }
}
