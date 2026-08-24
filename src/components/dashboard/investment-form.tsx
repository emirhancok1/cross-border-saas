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
import {
  countries,
  investmentTypes,
  opportunityStatuses,
  riskLevels,
} from "@/lib/validations"

type CompanyOption = { id: string; name: string }
type InvestmentOpportunity = {
  title: string
  type: string
  country: string
  sector: string
  price: number
  estimatedReturnPct: number
  riskLevel: string
  location: string
  status: string
  companyId: string | null
}

export async function InvestmentForm({
  action,
  companies,
  investment,
  error,
}: {
  action: (formData: FormData) => void
  companies: CompanyOption[]
  investment?: InvestmentOpportunity
  error?: string
}) {
  const t = await getTranslations("Investments.form")
  const tCommon = await getTranslations("Common")

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>
          {investment ? t("editTitle") : t("newTitle")}
        </CardTitle>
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
              defaultValue={investment?.title}
              placeholder={t("titlePlaceholder")}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="type">{t("type")}</Label>
              <LabeledSelect
                id="type"
                name="type"
                required
                defaultValue={investment?.type}
                placeholder={t("typePlaceholder")}
                options={investmentTypes.map((type) => ({
                  value: type,
                  label: tCommon(`investmentType.${type}`),
                }))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="country">{t("country")}</Label>
              <LabeledSelect
                id="country"
                name="country"
                required
                defaultValue={investment?.country}
                placeholder={t("countryPlaceholder")}
                options={countries.map((country) => ({
                  value: country,
                  label: tCommon(`country.${country}`),
                }))}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="sector">{t("sector")}</Label>
            <Input
              id="sector"
              name="sector"
              required
              defaultValue={investment?.sector}
              placeholder={t("sectorPlaceholder")}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="price">{t("price")}</Label>
              <Input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                required
                defaultValue={investment?.price}
                placeholder="250000"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="estimatedReturnPct">
                {t("estimatedReturn")}
              </Label>
              <Input
                id="estimatedReturnPct"
                name="estimatedReturnPct"
                type="number"
                min="0"
                step="0.01"
                required
                defaultValue={investment?.estimatedReturnPct}
                placeholder="12.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="riskLevel">{t("riskLevel")}</Label>
              <LabeledSelect
                id="riskLevel"
                name="riskLevel"
                required
                defaultValue={investment?.riskLevel}
                placeholder={t("riskLevelPlaceholder")}
                options={riskLevels.map((risk) => ({
                  value: risk,
                  label: tCommon(`riskLevel.${risk}`),
                }))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="status">{t("status")}</Label>
              <LabeledSelect
                id="status"
                name="status"
                required
                defaultValue={investment?.status ?? "ACTIVE"}
                placeholder={t("statusPlaceholder")}
                options={opportunityStatuses.map((status) => ({
                  value: status,
                  label: tCommon(`opportunityStatus.${status}`),
                }))}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="location">{t("location")}</Label>
            <Input
              id="location"
              name="location"
              required
              defaultValue={investment?.location}
              placeholder={t("locationPlaceholder")}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="companyId">{t("company")}</Label>
            <LabeledSelect
              id="companyId"
              name="companyId"
              defaultValue={investment?.companyId ?? "none"}
              placeholder={t("companyPlaceholder")}
              options={[
                { value: "none", label: t("companyNone") },
                ...companies.map((company) => ({
                  value: company.id,
                  label: company.name,
                })),
              ]}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard/investments" />}
            >
              {tCommon("cancel")}
            </Button>
            <Button type="submit">
              {investment ? t("saveButton") : t("createButton")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
