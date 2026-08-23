import { Card, CardContent } from "@/components/ui/card"

export default function ProjectsPage() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Projects</h1>
        <p className="text-sm text-muted-foreground">
          Projects belonging to this workspace.
        </p>
      </div>
      <Card>
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          No projects yet.
        </CardContent>
      </Card>
    </div>
  )
}
