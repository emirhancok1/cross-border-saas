import Link from "next/link"
import { getTranslations } from "next-intl/server"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { LabeledSelect } from "@/components/dashboard/labeled-select"
import { countries } from "@/lib/validations"

export type InvestmentFilterValues = {
  country?: string
  sector?: string
  minPrice?: string
  maxPrice?: string
  minReturn?: string
}

export async function InvestmentFilters({
  values,
}: {
  values: InvestmentFilterValues
}) {
  const t = await getTranslations("Investments.filters")
  const tCommon = await getTranslations("Common")

  return (
    <form
      method="get"
      className="flex flex-wrap items-end gap-3 rounded-lg border bg-muted/30 p-3"
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="filter-country" className="text-xs">
          {t("country")}
        </Label>
        <LabeledSelect
          id="filter-country"
          name="country"
          defaultValue={values.country ?? "all"}
          placeholder={t("all")}
          options={[
            { value: "all", label: t("all") },
            ...countries.map((country) => ({
              value: country,
              label: tCommon(`country.${country}`),
            })),
          ]}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="filter-sector" className="text-xs">
          {t("sector")}
        </Label>
        <Input
          id="filter-sector"
          name="sector"
          defaultValue={values.sector}
          placeholder={t("sectorPlaceholder")}
          className="w-40"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="filter-minPrice" className="text-xs">
          {t("minPrice")}
        </Label>
        <Input
          id="filter-minPrice"
          name="minPrice"
          type="number"
          min="0"
          defaultValue={values.minPrice}
          placeholder="0"
          className="w-32"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="filter-maxPrice" className="text-xs">
          {t("maxPrice")}
        </Label>
        <Input
          id="filter-maxPrice"
          name="maxPrice"
          type="number"
          min="0"
          defaultValue={values.maxPrice}
          placeholder={t("maxPricePlaceholder")}
          className="w-32"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="filter-minReturn" className="text-xs">
          {t("minReturn")}
        </Label>
        <Input
          id="filter-minReturn"
          name="minReturn"
          type="number"
          min="0"
          step="0.1"
          defaultValue={values.minReturn}
          placeholder="0"
          className="w-32"
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit" variant="secondary">
          {t("apply")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          nativeButton={false}
          render={<Link href="/dashboard/investments" />}
        >
          {t("clear")}
        </Button>
      </div>
    </form>
  )
}
