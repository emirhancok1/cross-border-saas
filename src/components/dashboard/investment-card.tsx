import Link from "next/link"
import { Building2, MapPin } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { DeleteEntityButton } from "@/components/dashboard/delete-entity-button"
import { deleteInvestmentOpportunity } from "@/lib/actions/investments"
import { toIntlLocale } from "@/i18n/date-format"
import { isLocale } from "@/i18n/locales"
import { cn } from "@/lib/utils"
import type {
  countries,
  investmentTypes,
  opportunityStatuses,
  riskLevels,
} from "@/lib/validations"

function riskTone(risk: string) {
  if (risk === "LOW") {
    return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
  }
  if (risk === "MEDIUM") {
    return "bg-amber-500/15 text-amber-600 dark:text-amber-400"
  }
  return "bg-destructive/15 text-destructive"
}

export type InvestmentCardData = {
  id: string
  title: string
  type: (typeof investmentTypes)[number]
  country: (typeof countries)[number]
  sector: string
  price: number
  estimatedReturnPct: number
  riskLevel: (typeof riskLevels)[number]
  location: string
  status: (typeof opportunityStatuses)[number]
  company: { name: string } | null
}

export async function InvestmentCard({
  investment,
}: {
  investment: InvestmentCardData
}) {
  const t = await getTranslations("Investments.card")
  const tCommon = await getTranslations("Common")
  const localeValue = await getLocale()
  const priceFormatter = new Intl.NumberFormat(
    toIntlLocale(isLocale(localeValue) ? localeValue : "tr"),
    { maximumFractionDigits: 0 }
  )

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <Badge variant="secondary">
              {tCommon(`investmentType.${investment.type}`)}
            </Badge>
            <h3 className="text-base font-medium leading-snug">
              {investment.title}
            </h3>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
              riskTone(investment.riskLevel)
            )}
          >
            {t("risk", { level: tCommon(`riskLevel.${investment.riskLevel}`) })}
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" />
          {investment.location} · {tCommon(`country.${investment.country}`)}
        </div>
        {investment.company && (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Building2 className="size-3.5 shrink-0" />
            {investment.company.name}
          </div>
        )}
        <div className="flex items-end justify-between gap-2 pt-1">
          <div>
            <p className="text-xs text-muted-foreground">{t("price")}</p>
            <p className="text-xl font-semibold">
              {priceFormatter.format(investment.price)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">{t("estimatedReturn")}</p>
            <p className="text-xl font-semibold text-emerald-600 dark:text-emerald-400">
              %{investment.estimatedReturnPct}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between border-t pt-3">
          <Badge variant="outline">
            {tCommon(`opportunityStatus.${investment.status}`)}
          </Badge>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={
                <Link href={`/dashboard/investments/${investment.id}/edit`} />
              }
            >
              {tCommon("edit")}
            </Button>
            <DeleteEntityButton
              entityLabel={investment.title}
              action={deleteInvestmentOpportunity.bind(null, investment.id)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
