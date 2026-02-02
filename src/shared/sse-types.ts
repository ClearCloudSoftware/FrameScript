// SSE event type definitions mirroring existing WebSocket message types

export interface StageUpdateEvent {
  type: "stage_update"
  projectId: number
  stageId: number
  status: "pending" | "generating" | "complete" | "failed" | "cancelled"
  error?: string
}

export interface GenerationCompleteEvent {
  type: "generation_complete"
  projectId: number
}

export interface GenerationFailedEvent {
  type: "generation_failed"
  projectId: number
}

export interface SnapshotGeneration {
  projectId: number
  stages: Array<{ stageId: number; status: string; error?: string }>
}

export interface SnapshotEvent {
  type: "snapshot"
  generations: SnapshotGeneration[]
}

export type SseEvent =
  | StageUpdateEvent
  | GenerationCompleteEvent
  | GenerationFailedEvent
  | SnapshotEvent
