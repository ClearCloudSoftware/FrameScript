import { Film } from "lucide-react"

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 py-20 text-muted-foreground">
      <Film className="h-12 w-12" />
      <p className="text-lg">Select a project or create a new one</p>
    </div>
  )
}
