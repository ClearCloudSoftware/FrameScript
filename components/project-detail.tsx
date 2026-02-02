"use client"

import { useRouter } from "next/navigation"
import {
  useProject,
  useGenerateProject,
  useDeleteProject,
  useDuplicateProject,
  useRetryStage,
  useCancelGeneration,
} from "@/hooks/use-projects"
import { useSettings } from "@/hooks/use-settings"
import { StageList } from "@/components/stage-list"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Loader2,
  Play,
  Trash2,
  Copy,
  AlertCircle,
} from "lucide-react"
import { toast } from "sonner"

interface ProjectDetailProps {
  projectId: string
}

export function ProjectDetail({ projectId }: ProjectDetailProps) {
  const router = useRouter()
  const { data, isLoading, error } = useProject(projectId)
  const { data: settings } = useSettings()
  const { mutate: generate, isPending: isGenerating } = useGenerateProject()
  const { mutate: deleteProject, isPending: isDeleting } = useDeleteProject()
  const { mutate: duplicateProject, isPending: isDuplicating } =
    useDuplicateProject()
  const { mutate: retryStage } = useRetryStage()
  const { mutate: cancelStage } = useCancelGeneration()

  const handleGenerate = () => {
    if (!settings?.hasApiKey) {
      toast.error("Please configure your API key in settings first.")
      return
    }
    generate(Number(projectId))
  }

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this project?")) {
      deleteProject(Number(projectId), {
        onSuccess: () => router.push("/"),
      })
    }
  }

  const handleDuplicate = () => {
    duplicateProject(Number(projectId))
  }

  const handleRetry = (stageId: number) => {
    if (!settings?.hasApiKey) {
      toast.error("Please configure your API key in settings first.")
      return
    }
    retryStage(stageId)
  }

  const handleCancel = (stageId: number) => {
    cancelStage(stageId)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <AlertCircle className="h-8 w-8 text-destructive" />
        <h2 className="text-xl font-semibold">Project Not Found</h2>
        <Button variant="outline" onClick={() => router.push("/")}>
          Back to Home
        </Button>
      </div>
    )
  }

  const { project, stages } = data

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          <div className="mt-1 flex items-center gap-2 flex-wrap">
            <Badge variant={project.status === "completed" ? "default" : "secondary"}>
              {project.status}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {stages.length} stage{stages.length !== 1 ? "s" : ""}
            </span>
            {project.aspectRatio && (
              <Badge variant="outline" className="text-xs">{project.aspectRatio}</Badge>
            )}
            {project.resolution && (
              <Badge variant="outline" className="text-xs">{project.resolution}</Badge>
            )}
            {project.durationSeconds && (
              <Badge variant="outline" className="text-xs">{project.durationSeconds}s</Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {(project.status === "pending" || project.status === "failed") && (
            <Button onClick={handleGenerate} disabled={isGenerating}>
              {isGenerating ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Play className="h-4 w-4 mr-2" />
              )}
              Generate
            </Button>
          )}
          <Button
            variant="outline"
            size="icon"
            onClick={handleDuplicate}
            disabled={isDuplicating}
            title="Duplicate project"
          >
            <Copy className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-muted-foreground hover:text-destructive"
            title="Delete project"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <StageList
        stages={stages}
        projectStatus={project.status}
        onRetry={handleRetry}
        onCancel={handleCancel}
      />
    </div>
  )
}
