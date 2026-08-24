import Link from "next/link"
import { Plus } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { NeedCard } from "@/components/dashboard/need-card"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function NeedsPage() {
  const t = await getTranslations("Needs")
  const needsRaw = await prisma.companyNeed.findMany({
    include: {
      company: { select: { name: true } },
      matches: {
        include: {
          investmentOpportunity: {
            include: { company: { select: { name: true } } },
          },
        },
        orderBy: { matchScore: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  const needs = needsRaw.map((need) => ({
    ...need,
    budgetMin: Number(need.budgetMin),
    budgetMax: Number(need.budgetMax),
    matches: need.matches.map((match) => ({
      id: match.id,
      matchScore: match.matchScore,
      matchReasoning: {
        tr: match.matchReasoningTr,
        de: match.matchReasoningDe,
        en: match.matchReasoningEn,
      },
      potentialRisks: match.potentialRisks,
      actionPlan: match.actionPlan,
      opportunity: {
        id: match.investmentOpportunity.id,
        title: match.investmentOpportunity.title,
        type: match.investmentOpportunity.type,
        country: match.investmentOpportunity.country,
        sector: match.investmentOpportunity.sector,
        price: Number(match.investmentOpportunity.price),
        estimatedReturnPct: Number(match.investmentOpportunity.estimatedReturnPct),
        riskLevel: match.investmentOpportunity.riskLevel,
        location: match.investmentOpportunity.location,
        company: match.investmentOpportunity.company,
      },
    })),
  }))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/needs/new" />}>
          <Plus />
          {t("newButton")}
        </Button>
      </div>

      {needs.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {t("empty")}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {needs.map((need) => (
            <NeedCard key={need.id} need={need} />
          ))}
        </div>
      )}
    </div>
  )
}
