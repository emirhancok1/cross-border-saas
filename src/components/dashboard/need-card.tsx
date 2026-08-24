import Link from "next/link"
import { Building2 } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { DeleteEntityButton } from "@/components/dashboard/delete-entity-button"
import { NeedMatchPanel, type Match } from "@/components/dashboard/need-match-panel"
import { deleteCompanyNeed } from "@/lib/actions/needs"
import { toIntlLocale } from "@/i18n/date-format"
import { isLocale } from "@/i18n/locales"
import type { countries } from "@/lib/validations"

export type NeedCardData = {
  id: string
  title: string
  targetCountry: (typeof countries)[number]
  sector: string
  budgetMin: number
  budgetMax: number
  details: string | null
  company: { name: string }
  matches: Match[]
}

export async function NeedCard({ need }: { need: NeedCardData }) {
  const t = await getTranslations("Needs.card")
  const tCommon = await getTranslations("Common")
  const localeValue = await getLocale()
  const budgetFormatter = new Intl.NumberFormat(
    toIntlLocale(isLocale(localeValue) ? localeValue : "tr"),
    { maximumFractionDigits: 0 }
  )

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-1">
          <Badge variant="secondary">{tCommon(`country.${need.targetCountry}`)}</Badge>
          <h3 className="text-base font-medium leading-snug">{need.title}</h3>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Building2 className="size-3.5 shrink-0" />
          {need.company.name}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className="text-muted-foreground">
            {t("sector")}: <span className="font-medium text-foreground">{need.sector}</span>
          </span>
          <span className="text-muted-foreground">
            {t("budget")}:{" "}
            <span className="font-medium text-foreground">
              {budgetFormatter.format(need.budgetMin)} –{" "}
              {budgetFormatter.format(need.budgetMax)}
            </span>
          </span>
        </div>
        {need.details && (
          <p className="text-sm text-muted-foreground">{need.details}</p>
        )}
        <div className="flex items-center justify-end gap-1 border-t pt-3">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href={`/dashboard/needs/${need.id}/edit`} />}
          >
            {tCommon("edit")}
          </Button>
          <DeleteEntityButton
            entityLabel={need.title}
            action={deleteCompanyNeed.bind(null, need.id)}
          />
        </div>
        <NeedMatchPanel needId={need.id} cachedMatches={need.matches} />
      </CardContent>
    </Card>
  )
}
