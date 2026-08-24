import Link from "next/link"
import { getTranslations } from "next-intl/server"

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

export async function CompanyForm({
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
  const t = await getTranslations("Companies.form")
  const tCommon = await getTranslations("Common")

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>{company ? t("editTitle") : t("newTitle")}</CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}
        <form action={action} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">{t("name")}</Label>
            <Input
              id="name"
              name="name"
              required
              defaultValue={company?.name}
              placeholder={t("namePlaceholder")}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="domain">{t("domain")}</Label>
            <Input
              id="domain"
              name="domain"
              defaultValue={company?.domain ?? ""}
              placeholder={t("domainPlaceholder")}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="industry">{t("industry")}</Label>
            <Input
              id="industry"
              name="industry"
              defaultValue={company?.industry ?? ""}
              placeholder={t("industryPlaceholder")}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="projectId">{t("project")}</Label>
            <LabeledSelect
              id="projectId"
              name="projectId"
              required
              defaultValue={company?.projectId}
              placeholder={t("projectPlaceholder")}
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
              {tCommon("cancel")}
            </Button>
            <Button type="submit">
              {company ? t("saveButton") : t("createButton")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
