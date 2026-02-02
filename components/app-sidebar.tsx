"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Film, Plus, Video } from "lucide-react"
import { useProjects } from "@/src/hooks/use-projects"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSkeleton,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"

export function AppSidebar() {
  const pathname = usePathname()
  const { data: projects, isLoading } = useProjects()

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Film className="h-5 w-5" />
          <span>FrameScript</span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2 py-2">
        <SidebarMenu>
          {isLoading ? (
            <>
              <SidebarMenuSkeleton />
              <SidebarMenuSkeleton />
              <SidebarMenuSkeleton />
            </>
          ) : !projects || projects.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted-foreground">
              No projects yet
            </p>
          ) : (
            projects.map(
              (project: { id: number; title: string; status: string }) => {
                const isActive = pathname === `/projects/${project.id}`
                return (
                  <SidebarMenuItem key={project.id}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link href={`/projects/${project.id}`}>
                        <Video className="h-4 w-4" />
                        <span className="truncate">{project.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              },
            )
          )}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="border-t p-2">
        <Button asChild variant="outline" className="w-full">
          <Link href="/create">
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Link>
        </Button>
      </SidebarFooter>
    </Sidebar>
  )
}
