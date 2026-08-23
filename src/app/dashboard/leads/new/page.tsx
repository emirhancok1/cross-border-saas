import { LeadForm } from "@/components/dashboard/lead-form"
import { createLead } from "@/lib/actions/leads"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function NewLeadPage({
  searchParams,
}: {
  searchParams: { error?: string }
}) {
  const companies = await prisma.company.findMany({ orderBy: { name: "asc" } })

  return (
    <LeadForm
      action={createLead}
      companies={companies}
      error={searchParams.error}
    />
  )
}
