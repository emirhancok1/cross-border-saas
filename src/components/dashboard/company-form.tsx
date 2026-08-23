import Link from "next/link"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { LabeledSelect } from "@/components/dashboard/labeled-select"

type Project = { id: string; name: string }
type Company = {
  name: string
  domain: string | null
  industry: string | null
  projectId: string
}

export function CompanyForm({
  action,
  projects,
  company,
  error,
}: {
  action: (formData: FormData) => void
  projects: Project[]
  company?: Company
  error?: string
}) {
  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>{company ? "Edit company" : "New company"}</CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}
        <form action={action} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Company name</Label>
            <Input
              id="name"
              name="name"
              required
              defaultValue={company?.name}
              placeholder="Globex Corporation"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="domain">Domain</Label>
            <Input
              id="domain"
              name="domain"
              defaultValue={company?.domain ?? ""}
              placeholder="globex.com"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="industry">Industry</Label>
            <Input
              id="industry"
              name="industry"
              defaultValue={company?.industry ?? ""}
              placeholder="Manufacturing"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="projectId">Project</Label>
            <LabeledSelect
              id="projectId"
              name="projectId"
              required
              defaultValue={company?.projectId}
              placeholder="Select a project"
              options={projects.map((project) => ({
                value: project.id,
                label: project.name,
              }))}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard/companies" />}
            >
              Cancel
            </Button>
            <Button type="submit">
              {company ? "Save changes" : "Create company"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
