"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useCreateProject } from "@/src/hooks/use-projects"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Trash2, Film, Layers, Loader2 } from "lucide-react"

export function CreateProjectForm() {
  const router = useRouter()
  const { mutate: createProject, isPending } = useCreateProject()

  const [name, setName] = useState("")
  const [mode, setMode] = useState<"single" | "multi">("single")
  const [singlePrompt, setSinglePrompt] = useState("")
  const [stages, setStages] = useState([{ id: 1, prompt: "" }])

  const handleSubmit = () => {
    const finalStages =
      mode === "single"
        ? [{ prompt: singlePrompt }]
        : stages.map((s) => ({ prompt: s.prompt }))

    if (mode === "single" && !singlePrompt.trim()) return
    if (mode === "multi" && finalStages.some((s) => !s.prompt.trim())) return

    createProject(
      {
        name: name || (mode === "single" ? "Untitled Clip" : "Untitled Story"),
        isMultistage: mode === "multi",
        stages: finalStages,
      },
      {
        onSuccess: (data: { id: number }) => {
          router.push(`/projects/${data.id}`)
        },
      },
    )
  }

  const addStage = () => {
    setStages([...stages, { id: Date.now(), prompt: "" }])
  }

  const removeStage = (id: number) => {
    if (stages.length > 1) {
      setStages(stages.filter((s) => s.id !== id))
    }
  }

  const updateStage = (id: number, val: string) => {
    setStages(stages.map((s) => (s.id === id ? { ...s, prompt: val } : s)))
  }

  return (
    <div className="space-y-8">
      <Card className="p-1 rounded-2xl bg-secondary/30 border-white/5">
        <Tabs
          value={mode}
          onValueChange={(v) => setMode(v as "single" | "multi")}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2 bg-transparent p-0 gap-2">
            <TabsTrigger
              value="single"
              className="rounded-xl py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg transition-all duration-300"
            >
              <Film className="w-4 h-4 mr-2" /> Single Clip
            </TabsTrigger>
            <TabsTrigger
              value="multi"
              className="rounded-xl py-3 data-[state=active]:bg-accent data-[state=active]:text-accent-foreground data-[state=active]:shadow-lg transition-all duration-300"
            >
              <Layers className="w-4 h-4 mr-2" /> Multistage Story
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </Card>

      <div className="space-y-2">
        <Label className="text-base">
          Project Name{" "}
          <span className="text-muted-foreground text-sm font-normal">
            (Optional)
          </span>
        </Label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Cyberpunk City Intro"
          className="h-12 bg-secondary/50 border-white/10 focus:border-primary/50 text-lg rounded-xl"
        />
      </div>

      {mode === "single" ? (
        <div className="space-y-2">
          <Label className="text-base">Prompt</Label>
          <Textarea
            value={singlePrompt}
            onChange={(e) => setSinglePrompt(e.target.value)}
            placeholder="Describe your video scene in detail..."
            className="min-h-[160px] bg-secondary/50 border-white/10 focus:border-primary/50 text-lg leading-relaxed rounded-xl resize-none p-4"
          />
          <p className="text-xs text-muted-foreground text-right">
            Be specific about lighting, camera angle, and movement.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {stages.map((stage, index) => (
            <div key={stage.id} className="relative group">
              <div className="absolute -left-4 top-0 bottom-0 w-1 bg-white/10 rounded-full group-hover:bg-accent/50 transition-colors" />
              <div className="pl-6 space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-base text-accent">
                    Stage {index + 1}
                  </Label>
                  {stages.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeStage(stage.id)}
                      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <Textarea
                  value={stage.prompt}
                  onChange={(e) => updateStage(stage.id, e.target.value)}
                  placeholder={`Scene ${index + 1} description...`}
                  className="min-h-[100px] bg-secondary/50 border-white/10 focus:border-accent/50 rounded-xl resize-none"
                />
              </div>
            </div>
          ))}

          <Button
            variant="outline"
            onClick={addStage}
            className="w-full h-12 border-dashed border-white/20 hover:border-accent hover:bg-accent/5 hover:text-accent"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Next Stage
          </Button>
        </div>
      )}

      <div className="pt-8 border-t border-white/10">
        <Button
          onClick={handleSubmit}
          disabled={isPending}
          className={`w-full h-14 text-lg font-semibold rounded-xl shadow-lg transition-all ${
            mode === "single"
              ? "bg-primary hover:bg-primary/90 hover:shadow-primary/20"
              : "bg-accent hover:bg-accent/90 hover:shadow-accent/20"
          }`}
        >
          {isPending ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Creating
              Project...
            </>
          ) : (
            "Create Project"
          )}
        </Button>
      </div>
    </div>
  )
}
