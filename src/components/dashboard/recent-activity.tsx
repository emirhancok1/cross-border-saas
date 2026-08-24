import Link from "next/link"
import { Sparkles, UserPlus } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"

import { statusBadgeClass } from "@/components/dashboard/pipeline-distribution"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toIntlLocale } from "@/i18n/date-format"
import { isLocale } from "@/i18n/locales"
import { cn } from "@/lib/utils"
import type { leadStatuses } from "@/lib/validations"

type LeadStatusKey = (typeof leadStatuses)[number]
type Country = "TR" | "DE"

const countryFlags: Record<Country, string> = { TR: "🇹🇷", DE: "🇩🇪" }

export type ActivityItem = {
  id: string
  type: "lead" | "analysis"
  leadId: string
  leadName: string
  companyName: string
  companyCountry: Country | null
  status: LeadStatusKey
  detail: string
  date: Date
}

export async function RecentActivity({ items }: { items: ActivityItem[] }) {
  const t = await getTranslations("Dashboard.activity")
  const tStatus = await getTranslations("Common.leadStatus")
  const localeValue = await getLocale()
  const intlLocale = toIntlLocale(isLocale(localeValue) ? localeValue : "tr")

  if (items.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        {t("empty")}
      </p>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("columnType")}</TableHead>
          <TableHead>{t("columnLead")}</TableHead>
          <TableHead>{t("columnDetail")}</TableHead>
          <TableHead className="text-right">{t("columnDate")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow
            key={`${item.type}-${item.id}`}
            className="transition-colors hover:bg-slate-800/50"
          >
            <TableCell>
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border-0 px-2 py-0.5 text-xs font-medium ring-1",
                  item.type === "lead"
                    ? "bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-violet-300 ring-violet-500/20"
                    : "bg-gradient-to-r from-pink-500/20 to-purple-500/20 text-pink-300 ring-pink-500/20"
                )}
              >
                {item.type === "lead" ? (
                  <UserPlus className="size-3" />
                ) : (
                  <Sparkles className="size-3" />
                )}
                {item.type === "lead" ? t("newLeadBadge") : t("aiAnalysisBadge")}
              </span>
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-1.5">
                <Link
                  href={`/dashboard/leads/${item.leadId}/edit`}
                  className="font-medium hover:underline"
                >
                  {item.leadName}
                </Link>
                {item.companyCountry && (
                  <span className="text-xs" title={item.companyCountry}>
                    {countryFlags[item.companyCountry]}
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground">
                  {item.companyName}
                </span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-medium",
                    statusBadgeClass[item.status]
                  )}
                >
                  {tStatus(item.status)}
                </span>
              </div>
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">
              {item.detail}
            </TableCell>
            <TableCell className="text-right text-sm text-muted-foreground tabular-nums">
              {item.date.toLocaleString(intlLocale, {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
