import { InvestmentForm } from "@/components/dashboard/investment-form"
import { createInvestmentOpportunity } from "@/lib/actions/investments"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function NewInvestmentPage({
  searchParams,
}: {
  searchParams: { error?: string }
}) {
  const companies = await prisma.company.findMany({ orderBy: { name: "asc" } })

  return (
    <InvestmentForm
      action={createInvestmentOpportunity}
      companies={companies}
      error={searchParams.error}
    />
  )
}
