import Link from "next/link"
import { Plus } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { InvestmentCard } from "@/components/dashboard/investment-card"
import { InvestmentFilters } from "@/components/dashboard/investment-filters"
import { prisma } from "@/lib/prisma"
import { countries } from "@/lib/validations"
import type { Prisma } from "@/generated/prisma/client"

export const dynamic = "force-dynamic"

export default async function InvestmentsPage({
  searchParams,
}: {
  searchParams: {
    country?: string
    sector?: string
    minPrice?: string
    maxPrice?: string
    minReturn?: string
  }
}) {
  const t = await getTranslations("Investments")
  const where: Prisma.InvestmentOpportunityWhereInput = {}

  if (
    searchParams.country &&
    countries.includes(searchParams.country as (typeof countries)[number])
  ) {
    where.country = searchParams.country as (typeof countries)[number]
  }
  if (searchParams.sector) {
    where.sector = { contains: searchParams.sector, mode: "insensitive" }
  }
  const minPrice = Number(searchParams.minPrice)
  const maxPrice = Number(searchParams.maxPrice)
  const minReturn = Number(searchParams.minReturn)
  const hasMinPrice = Boolean(searchParams.minPrice) && !Number.isNaN(minPrice)
  const hasMaxPrice = Boolean(searchParams.maxPrice) && !Number.isNaN(maxPrice)
  if (hasMinPrice || hasMaxPrice) {
    where.price = {
      ...(hasMinPrice ? { gte: minPrice } : {}),
      ...(hasMaxPrice ? { lte: maxPrice } : {}),
    }
  }
  if (searchParams.minReturn && !Number.isNaN(minReturn)) {
    where.estimatedReturnPct = { gte: minReturn }
  }

  const investmentsRaw = await prisma.investmentOpportunity.findMany({
    where,
    include: { company: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  })

  const investments = investmentsRaw.map((investment) => ({
    ...investment,
    price: Number(investment.price),
    estimatedReturnPct: Number(investment.estimatedReturnPct),
  }))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/dashboard/investments/new" />}
        >
          <Plus />
          {t("newButton")}
        </Button>
      </div>

      <InvestmentFilters
        values={{
          country: searchParams.country,
          sector: searchParams.sector,
          minPrice: searchParams.minPrice,
          maxPrice: searchParams.maxPrice,
          minReturn: searchParams.minReturn,
        }}
      />

      {investments.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {t("empty")}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {investments.map((investment) => (
            <InvestmentCard key={investment.id} investment={investment} />
          ))}
        </div>
      )}
    </div>
  )
}
