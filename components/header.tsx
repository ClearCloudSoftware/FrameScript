"use client"

import { useState } from "react"
import { Loader2, Settings } from "lucide-react"
import { useProjects } from "@/src/hooks/use-projects"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SettingsDialog } from "@/components/settings-dialog"

export function Header() {
  const { data: projects } = useProjects()
  const [settingsOpen, setSettingsOpen] = useState(false)

  const isGenerating = projects?.some(
    (p: { status: string }) => p.status === "generating",
  )

  return (
    <header className="flex h-14 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-2" />
      <Separator orientation="vertical" className="h-6" />

      <div className="flex-1" />

      {isGenerating && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Generating...</span>
        </div>
      )}

      <Button
        variant="ghost"
        size="icon"
        onClick={() => setSettingsOpen(true)}
      >
        <Settings className="h-4 w-4" />
        <span className="sr-only">Settings</span>
      </Button>

      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </header>
  )
}
