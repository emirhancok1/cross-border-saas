import { NeedForm } from "@/components/dashboard/need-form"
import { createCompanyNeed } from "@/lib/actions/needs"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function NewNeedPage({
  searchParams,
}: {
  searchParams: { error?: string }
}) {
  const companies = await prisma.company.findMany({ orderBy: { name: "asc" } })

  return (
    <NeedForm
      action={createCompanyNeed}
      companies={companies}
      error={searchParams.error}
    />
  )
}
