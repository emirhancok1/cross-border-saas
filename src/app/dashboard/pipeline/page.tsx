import Link from "next/link"
import { Plus } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { Button } from "@/components/ui/button"
import { PipelineBoard, type PipelineLead } from "@/components/dashboard/pipeline-board"
import { leadStatuses } from "@/lib/validations"
import { prisma } from "@/lib/prisma"
import type { LeadStatus } from "@/generated/prisma/enums"

export const dynamic = "force-dynamic"

export default async function PipelinePage() {
  const t = await getTranslations("Pipeline")
  const leads = await prisma.lead.findMany({
    include: { company: { select: { name: true } } },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
  })

  const columns = leadStatuses.reduce((acc, status) => {
    acc[status] = leads.filter((lead) => lead.status === status)
    return acc
  }, {} as Record<LeadStatus, PipelineLead[]>)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/leads/new" />}>
          <Plus />
          {t("newButton")}
        </Button>
      </div>
      <PipelineBoard initialColumns={columns} />
    </div>
  )
}
