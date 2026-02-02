"use client"

import { useState } from "react"
import { useUpdateStage } from "@/hooks/use-projects"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Loader2,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  X,
  Pencil,
  ChevronDown,
} from "lucide-react"

type StageStatus =
  | "pending"
  | "generating"
  | "processing"
  | "completed"
  | "complete"
  | "failed"
  | "cancelled"

interface Stage {
  id: number
  prompt: string
  negativePrompt: string | null
  aspectRatio: string | null
  resolution: string | null
  durationSeconds: number | null
  status: string | null
  sortOrder: number
  resultUrl: string | null
  localVideoPath: string | null
  error: string | null
}

interface StageListProps {
  stages: Stage[]
  projectStatus: string
  onRetry: (stageId: number) => void
  onCancel: (stageId: number) => void
}

function statusBadgeVariant(
  status: StageStatus,
): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "completed":
    case "complete":
      return "default"
    case "generating":
    case "processing":
      return "secondary"
    case "failed":
      return "destructive"
    default:
      return "outline"
  }
}

function StatusIcon({ status }: { status: StageStatus }) {
  switch (status) {
    case "generating":
    case "processing":
      return <Loader2 className="h-3 w-3 animate-spin" />
    case "completed":
    case "complete":
      return <CheckCircle2 className="h-3 w-3" />
    case "failed":
      return <AlertCircle className="h-3 w-3" />
    default:
      return null
  }
}

export function StageList({
  stages,
  projectStatus,
  onRetry,
  onCancel,
}: StageListProps) {
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editPrompt, setEditPrompt] = useState("")
  const [expandedNegPrompt, setExpandedNegPrompt] = useState<Set<number>>(new Set())
  const { mutate: updateStage, isPending: isUpdating } = useUpdateStage()

  const startEditing = (stage: Stage) => {
    setEditingId(stage.id)
    setEditPrompt(stage.prompt)
  }

  const cancelEditing = () => {
    setEditingId(null)
    setEditPrompt("")
  }

  const saveEdit = (stageId: number) => {
    if (!editPrompt.trim()) return
    updateStage(
      { id: stageId, prompt: editPrompt.trim() },
      {
        onSuccess: () => {
          setEditingId(null)
          setEditPrompt("")
        },
      },
    )
  }

  return (
    <div className="space-y-3">
      {stages.map((stage, idx) => {
        const status = (stage.status || "pending") as StageStatus
        const isEditing = editingId === stage.id
        const canEdit = status === "pending" || status === "failed"

        return (
          <Card key={stage.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Stage {idx + 1}
                  </span>
                  <Badge
                    variant={statusBadgeVariant(status)}
                    className="gap-1 text-xs"
                  >
                    <StatusIcon status={status} />
                    {status}
                  </Badge>
                  {stage.resolution && (
                    <Badge variant="outline" className="text-xs">{stage.resolution}</Badge>
                  )}
                  {stage.durationSeconds && (
                    <Badge variant="outline" className="text-xs">{stage.durationSeconds}s</Badge>
                  )}
                  {stage.aspectRatio && stage.aspectRatio !== "16:9" && (
                    <Badge variant="outline" className="text-xs">{stage.aspectRatio}</Badge>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editPrompt}
                      onChange={(e) => setEditPrompt(e.target.value)}
                      className="min-h-[80px] text-sm"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => saveEdit(stage.id)}
                        disabled={isUpdating || !editPrompt.trim()}
                      >
                        {isUpdating ? (
                          <Loader2 className="h-3 w-3 animate-spin mr-1" />
                        ) : null}
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={cancelEditing}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    {stage.prompt}
                  </p>
                )}

                {status === "failed" && stage.error && (
                  <p className="text-xs text-destructive mt-1">
                    Error: {stage.error}
                  </p>
                )}

                {stage.negativePrompt && (
                  <div className="mt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const next = new Set(expandedNegPrompt)
                        next.has(stage.id) ? next.delete(stage.id) : next.add(stage.id)
                        setExpandedNegPrompt(next)
                      }}
                      className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                    >
                      <ChevronDown className={`w-3 h-3 transition-transform ${expandedNegPrompt.has(stage.id) ? "rotate-180" : ""}`} />
                      Negative prompt
                    </button>
                    {expandedNegPrompt.has(stage.id) && (
                      <p className="text-xs text-muted-foreground mt-0.5 italic">
                        {stage.negativePrompt}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1">
                {canEdit && !isEditing && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => startEditing(stage)}
                    title="Edit prompt"
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </div>

            <div className="flex gap-2 mt-3">
              {(status === "failed" || status === "cancelled") && (
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 text-xs"
                  onClick={() => onRetry(stage.id)}
                >
                  <RotateCcw className="h-3 w-3" />
                  Retry
                </Button>
              )}
              {(status === "generating" || status === "processing") && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 text-xs text-muted-foreground hover:text-destructive"
                  onClick={() => onCancel(stage.id)}
                >
                  <X className="h-3 w-3" />
                  Cancel
                </Button>
              )}
            </div>

            {(stage.resultUrl || stage.localVideoPath) && (
              <div className="mt-3">
                <video
                  controls
                  preload="metadata"
                  className="w-full rounded-lg bg-black/50"
                  src={`/api/videos/${stage.id}`}
                >
                  <source src={`/api/videos/${stage.id}`} type="video/mp4" />
                </video>
              </div>
            )}
          </Card>
        )
      })}
    </div>
  )
}
