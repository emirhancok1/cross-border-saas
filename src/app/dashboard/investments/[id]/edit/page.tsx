import { notFound } from "next/navigation"

import { InvestmentForm } from "@/components/dashboard/investment-form"
import { InvestmentReportPanel } from "@/components/dashboard/investment-report-panel"
import { updateInvestmentOpportunity } from "@/lib/actions/investments"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function EditInvestmentPage({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: { error?: string }
}) {
  const [investment, companies] = await Promise.all([
    prisma.investmentOpportunity.findUnique({
      where: { id: params.id },
      include: {
        reports: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    }),
    prisma.company.findMany({ orderBy: { name: "asc" } }),
  ])

  if (!investment) {
    notFound()
  }

  const latestReport = investment.reports[0] ?? null

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <InvestmentForm
        action={updateInvestmentOpportunity.bind(null, investment.id)}
        companies={companies}
        investment={{
          ...investment,
          price: Number(investment.price),
          estimatedReturnPct: Number(investment.estimatedReturnPct),
        }}
        error={searchParams.error}
      />
      <InvestmentReportPanel
        investmentOpportunityId={investment.id}
        title={investment.title}
        cached={latestReport}
      />
    </div>
  )
}
