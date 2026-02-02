import { CreateProjectForm } from "@/components/create-project-form"

export default function CreatePage() {
  return (
    <div className="container max-w-3xl mx-auto px-4 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-bold mb-2">New Project</h1>
        <p className="text-muted-foreground">
          Choose your workflow and start creating.
        </p>
      </div>

      <CreateProjectForm />
    </div>
  )
}
