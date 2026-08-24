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
import { Textarea } from "@/components/ui/textarea"
import { LabeledSelect } from "@/components/dashboard/labeled-select"
import { countries } from "@/lib/validations"

type CompanyOption = { id: string; name: string }
type CompanyNeed = {
  title: string
  targetCountry: string
  sector: string
  budgetMin: number
  budgetMax: number
  details: string | null
  companyId: string
}

export async function NeedForm({
  action,
  companies,
  need,
  error,
}: {
  action: (formData: FormData) => void
  companies: CompanyOption[]
  need?: CompanyNeed
  error?: string
}) {
  const t = await getTranslations("Needs.form")
  const tCommon = await getTranslations("Common")

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>{need ? t("editTitle") : t("newTitle")}</CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}
        <form action={action} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">{t("titleLabel")}</Label>
            <Input
              id="title"
              name="title"
              required
              defaultValue={need?.title}
              placeholder={t("titlePlaceholder")}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="companyId">{t("company")}</Label>
            <LabeledSelect
              id="companyId"
              name="companyId"
              required
              defaultValue={need?.companyId}
              placeholder={t("companyPlaceholder")}
              options={companies.map((company) => ({
                value: company.id,
                label: company.name,
              }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="targetCountry">{t("targetCountry")}</Label>
              <LabeledSelect
                id="targetCountry"
                name="targetCountry"
                required
                defaultValue={need?.targetCountry}
                placeholder={t("targetCountryPlaceholder")}
                options={countries.map((country) => ({
                  value: country,
                  label: tCommon(`country.${country}`),
                }))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="sector">{t("sector")}</Label>
              <Input
                id="sector"
                name="sector"
                required
                defaultValue={need?.sector}
                placeholder={t("sectorPlaceholder")}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="budgetMin">{t("minBudget")}</Label>
              <Input
                id="budgetMin"
                name="budgetMin"
                type="number"
                min="0"
                step="0.01"
                required
                defaultValue={need?.budgetMin}
                placeholder="50000"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="budgetMax">{t("maxBudget")}</Label>
              <Input
                id="budgetMax"
                name="budgetMax"
                type="number"
                min="0"
                step="0.01"
                required
                defaultValue={need?.budgetMax}
                placeholder="150000"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="details">{t("details")}</Label>
            <Textarea
              id="details"
              name="details"
              defaultValue={need?.details ?? ""}
              placeholder={t("detailsPlaceholder")}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard/needs" />}
            >
              {tCommon("cancel")}
            </Button>
            <Button type="submit">
              {need ? t("saveButton") : t("createButton")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
