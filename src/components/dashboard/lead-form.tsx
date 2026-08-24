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
import { leadStatuses } from "@/lib/validations"

type CompanyOption = { id: string; name: string }
type Lead = {
  firstName: string
  lastName: string | null
  email: string | null
  phone: string | null
  status: string
  companyId: string
}

export async function LeadForm({
  action,
  companies,
  lead,
  error,
}: {
  action: (formData: FormData) => void
  companies: CompanyOption[]
  lead?: Lead
  error?: string
}) {
  const t = await getTranslations("Leads.form")
  const tCommon = await getTranslations("Common")

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>{lead ? t("editTitle") : t("newTitle")}</CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}
        <form action={action} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="firstName">{t("firstName")}</Label>
              <Input
                id="firstName"
                name="firstName"
                required
                defaultValue={lead?.firstName}
                placeholder={t("firstNamePlaceholder")}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="lastName">{t("lastName")}</Label>
              <Input
                id="lastName"
                name="lastName"
                defaultValue={lead?.lastName ?? ""}
                placeholder={t("lastNamePlaceholder")}
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">{t("email")}</Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={lead?.email ?? ""}
              placeholder={t("emailPlaceholder")}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="phone">{t("phone")}</Label>
            <Input
              id="phone"
              name="phone"
              defaultValue={lead?.phone ?? ""}
              placeholder={t("phonePlaceholder")}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="companyId">{t("company")}</Label>
              <LabeledSelect
                id="companyId"
                name="companyId"
                required
                defaultValue={lead?.companyId}
                placeholder={t("companyPlaceholder")}
                options={companies.map((company) => ({
                  value: company.id,
                  label: company.name,
                }))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="status">{t("status")}</Label>
              <LabeledSelect
                id="status"
                name="status"
                required
                defaultValue={lead?.status ?? "NEW"}
                placeholder={t("statusPlaceholder")}
                options={leadStatuses.map((status) => ({
                  value: status,
                  label: tCommon(`leadStatus.${status}`),
                }))}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard/leads" />}
            >
              {tCommon("cancel")}
            </Button>
            <Button type="submit">
              {lead ? t("saveButton") : t("createButton")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
