"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useCreateProject } from "@/hooks/use-projects"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Trash2, Film, Layers, Loader2, ChevronDown, Settings2 } from "lucide-react"

export function CreateProjectForm() {
  const router = useRouter()
  const { mutate: createProject, isPending } = useCreateProject()

  const [name, setName] = useState("")
  const [mode, setMode] = useState<"single" | "multi">("single")
  const [singlePrompt, setSinglePrompt] = useState("")
  const [stages, setStages] = useState([{ id: 1, prompt: "", negativePrompt: "" }])

  // Video settings
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16">("16:9")
  const [resolution, setResolution] = useState<"720p" | "1080p" | "4k">("720p")
  const [durationSeconds, setDurationSeconds] = useState<4 | 6 | 8>(8)
  const [showSettings, setShowSettings] = useState(true)
  const [expandedAdvanced, setExpandedAdvanced] = useState<Set<number>>(new Set())

  const handleSubmit = () => {
    const finalStages =
      mode === "single"
        ? [{ prompt: singlePrompt, negativePrompt: undefined }]
        : stages.map((s) => ({
            prompt: s.prompt,
            negativePrompt: s.negativePrompt || undefined,
          }))

    if (mode === "single" && !singlePrompt.trim()) return
    if (mode === "multi" && finalStages.some((s) => !s.prompt.trim())) return

    createProject(
      {
        name: name || (mode === "single" ? "Untitled Clip" : "Untitled Story"),
        isMultistage: mode === "multi",
        aspectRatio,
        resolution,
        durationSeconds,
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
    setStages([...stages, { id: Date.now(), prompt: "", negativePrompt: "" }])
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

      <Card className="p-0 rounded-2xl bg-secondary/30 border-white/5 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowSettings(!showSettings)}
          className="w-full flex items-center justify-between p-4 text-left hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">Video Settings</span>
            <span className="text-xs text-muted-foreground">
              {aspectRatio} &middot; {resolution} &middot; {durationSeconds}s
            </span>
          </div>
          <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${showSettings ? "rotate-180" : ""}`} />
        </button>
        {showSettings && (
          <div className="px-4 pb-4 space-y-4 border-t border-white/5 pt-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Aspect Ratio</Label>
                <div className="flex gap-1">
                  {(["16:9", "9:16"] as const).map((ar) => (
                    <button
                      key={ar}
                      type="button"
                      onClick={() => setAspectRatio(ar)}
                      className={`flex-1 py-1.5 text-xs rounded-lg border transition-colors ${
                        aspectRatio === ar
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-secondary/50 border-white/10 hover:border-white/30"
                      }`}
                    >
                      {ar}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Resolution</Label>
                <select
                  value={resolution}
                  onChange={(e) => {
                    const val = e.target.value as "720p" | "1080p" | "4k"
                    setResolution(val)
                    if ((val === "1080p" || val === "4k") && durationSeconds !== 8) {
                      setDurationSeconds(8)
                    }
                  }}
                  className="w-full h-8 text-xs rounded-lg bg-secondary/50 border border-white/10 px-2 focus:border-primary/50 outline-none"
                >
                  <option value="720p">720p</option>
                  <option value="1080p">1080p</option>
                  <option value="4k">4K</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Duration</Label>
                <select
                  value={durationSeconds}
                  onChange={(e) => setDurationSeconds(Number(e.target.value) as 4 | 6 | 8)}
                  disabled={resolution === "1080p" || resolution === "4k"}
                  className="w-full h-8 text-xs rounded-lg bg-secondary/50 border border-white/10 px-2 focus:border-primary/50 outline-none disabled:opacity-50"
                >
                  <option value={4}>4s</option>
                  <option value={6}>6s</option>
                  <option value={8}>8s</option>
                </select>
              </div>
            </div>
            {(resolution === "1080p" || resolution === "4k") && (
              <p className="text-xs text-muted-foreground">
                Duration is fixed at 8s for {resolution} resolution.
              </p>
            )}
          </div>
        )}
      </Card>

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
                <button
                  type="button"
                  onClick={() => {
                    const next = new Set(expandedAdvanced)
                    next.has(stage.id) ? next.delete(stage.id) : next.add(stage.id)
                    setExpandedAdvanced(next)
                  }}
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                >
                  <ChevronDown className={`w-3 h-3 transition-transform ${expandedAdvanced.has(stage.id) ? "rotate-180" : ""}`} />
                  Advanced
                </button>
                {expandedAdvanced.has(stage.id) && (
                  <Textarea
                    value={stage.negativePrompt}
                    onChange={(e) =>
                      setStages(stages.map((s) =>
                        s.id === stage.id ? { ...s, negativePrompt: e.target.value } : s,
                      ))
                    }
                    placeholder="Negative prompt (what to avoid)..."
                    className="min-h-[60px] bg-secondary/50 border-white/10 focus:border-accent/50 rounded-xl resize-none text-sm"
                  />
                )}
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
