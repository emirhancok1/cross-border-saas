import { notFound } from "next/navigation"

import { AiEnrichPanel } from "@/components/dashboard/ai-enrich-panel"
import { LeadForm } from "@/components/dashboard/lead-form"
import { updateLead } from "@/lib/actions/leads"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function EditLeadPage({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: { error?: string }
}) {
  const [lead, companies] = await Promise.all([
    prisma.lead.findUnique({
      where: { id: params.id },
      include: {
        aiAnalyses: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    }),
    prisma.company.findMany({ orderBy: { name: "asc" } }),
  ])

  if (!lead) {
    notFound()
  }

  const latestAnalysis = lead.aiAnalyses[0] ?? null

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <LeadForm
        action={updateLead.bind(null, lead.id)}
        companies={companies}
        lead={lead}
        error={searchParams.error}
      />
      <AiEnrichPanel leadId={lead.id} cached={latestAnalysis} />
    </div>
  )
}
