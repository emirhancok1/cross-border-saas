"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import { ChevronDown, Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { InsufficientCreditsDialog } from "@/components/dashboard/insufficient-credits-dialog"
import { toIntlLocale } from "@/i18n/date-format"
import { isLocale } from "@/i18n/locales"
import { cn } from "@/lib/utils"
import type { countries, investmentTypes } from "@/lib/validations"

export type Match = {
  id: string
  matchScore: number
  matchReasoning: { tr: string; de: string; en: string }
  potentialRisks: string
  actionPlan: string
  opportunity: {
    id: string
    title: string
    type: (typeof investmentTypes)[number]
    country: (typeof countries)[number]
    sector: string
    price: number
    estimatedReturnPct: number
    riskLevel: string
    location: string
    company: { name: string } | null
  }
}

function scoreTone(score: number) {
  if (score >= 80) {
    return "border-transparent bg-emerald-500 text-white dark:bg-emerald-600"
  }
  if (score >= 50) {
    return "border-transparent bg-amber-500 text-white dark:bg-amber-600"
  }
  return "border-transparent bg-destructive text-white"
}

export function NeedMatchPanel({
  needId,
  cachedMatches,
}: {
  needId: string
  cachedMatches: Match[]
}) {
  const t = useTranslations("Needs.match")
  const tCommon = useTranslations("Common")
  const localeValue = useLocale()
  const router = useRouter()
  const priceFormatter = new Intl.NumberFormat(
    toIntlLocale(isLocale(localeValue) ? localeValue : "tr"),
    { maximumFractionDigits: 0 }
  )

  const [isLoading, setIsLoading] = useState(false)
  const [matches, setMatches] = useState<Match[]>(cachedMatches)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [hasRun, setHasRun] = useState(cachedMatches.length > 0)
  const [showCreditsDialog, setShowCreditsDialog] = useState(false)

  async function runMatch() {
    setIsLoading(true)
    try {
      const response = await fetch("/api/ai/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ needId }),
      })
      const data = await response.json()

      if (!response.ok) {
        if (data.code === "INSUFFICIENT_CREDITS") {
          setShowCreditsDialog(true)
          return
        }
        throw new Error(data.error ?? t("toastFailed"))
      }

      setMatches(data.matches)
      setHasRun(true)
      toast.success(
        data.matches.length > 0
          ? t("toastFound", { count: data.matches.length })
          : t("toastNotFound")
      )
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("toastFailed"))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <InsufficientCreditsDialog
        open={showCreditsDialog}
        onOpenChange={setShowCreditsDialog}
      />
      <Button
        onClick={runMatch}
        disabled={isLoading}
        variant="outline"
        size="sm"
        className="self-start"
      >
        {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
        {t("button")}
      </Button>

      {hasRun && matches.length === 0 && !isLoading && (
        <p className="text-xs text-muted-foreground">{t("noneFound")}</p>
      )}

      {matches.length > 0 && (
        <div className="flex flex-col gap-2">
          {matches.map((match) => {
            const isExpanded = expandedId === match.id
            return (
              <div key={match.id} className="rounded-lg border">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedId((current) => (current === match.id ? null : match.id))
                  }
                  className="flex w-full items-center justify-between gap-2 p-2.5 text-left"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Badge
                      className={cn(
                        "h-6 min-w-9 shrink-0 justify-center rounded-full px-1.5 text-xs font-semibold",
                        scoreTone(match.matchScore)
                      )}
                    >
                      {match.matchScore}
                    </Badge>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium">
                        {match.opportunity.title}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {tCommon(`investmentType.${match.opportunity.type}`)} ·{" "}
                        {tCommon(`country.${match.opportunity.country}`)}
                      </span>
                    </div>
                  </div>
                  <ChevronDown
                    className={cn(
                      "size-4 shrink-0 text-muted-foreground transition-transform",
                      isExpanded && "rotate-180"
                    )}
                  />
                </button>

                {isExpanded && (
                  <div className="flex flex-col gap-3 border-t p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <Link
                        href={`/dashboard/investments/${match.opportunity.id}/edit`}
                        className="font-medium hover:underline"
                      >
                        {t("viewOpportunity")}
                      </Link>
                      <span className="text-muted-foreground">
                        {priceFormatter.format(match.opportunity.price)} · %
                        {match.opportunity.estimatedReturnPct} {t("returnSuffix")}
                      </span>
                    </div>

                    <Tabs defaultValue="tr">
                      <TabsList>
                        <TabsTrigger value="tr">Türkçe</TabsTrigger>
                        <TabsTrigger value="de">Deutsch</TabsTrigger>
                        <TabsTrigger value="en">English</TabsTrigger>
                      </TabsList>
                      <TabsContent value="tr" className="text-sm text-muted-foreground">
                        {match.matchReasoning.tr}
                      </TabsContent>
                      <TabsContent value="de" className="text-sm text-muted-foreground">
                        {match.matchReasoning.de}
                      </TabsContent>
                      <TabsContent value="en" className="text-sm text-muted-foreground">
                        {match.matchReasoning.en}
                      </TabsContent>
                    </Tabs>

                    <div className="rounded-md bg-muted/30 p-2.5">
                      <span className="text-xs font-medium">{t("potentialRisks")}</span>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {match.potentialRisks}
                      </p>
                    </div>

                    <div className="rounded-md bg-muted/30 p-2.5">
                      <span className="text-xs font-medium">{t("actionPlan")}</span>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {match.actionPlan}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
