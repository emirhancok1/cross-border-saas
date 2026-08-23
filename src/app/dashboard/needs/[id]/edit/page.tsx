import { notFound } from "next/navigation"

import { NeedForm } from "@/components/dashboard/need-form"
import { updateCompanyNeed } from "@/lib/actions/needs"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function EditNeedPage({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: { error?: string }
}) {
  const [need, companies] = await Promise.all([
    prisma.companyNeed.findUnique({ where: { id: params.id } }),
    prisma.company.findMany({ orderBy: { name: "asc" } }),
  ])

  if (!need) {
    notFound()
  }

  return (
    <NeedForm
      action={updateCompanyNeed.bind(null, need.id)}
      companies={companies}
      need={{
        ...need,
        budgetMin: Number(need.budgetMin),
        budgetMax: Number(need.budgetMax),
      }}
      error={searchParams.error}
    />
  )
}
