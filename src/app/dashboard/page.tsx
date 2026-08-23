import { FolderKanban, Sparkles, TrendingUp, Users } from "lucide-react"

import { PipelineDistribution } from "@/components/dashboard/pipeline-distribution"
import {
  RecentActivity,
  type ActivityItem,
} from "@/components/dashboard/recent-activity"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { prisma } from "@/lib/prisma"
import { leadStatuses } from "@/lib/validations"

export const dynamic = "force-dynamic"

export default async function WorkspaceOverviewPage() {
  const [
    projectCount,
    activeLeadCount,
    totalAnalysisCount,
    statusGroups,
    latestScoreRows,
    recentLeads,
    recentAnalyses,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.lead.count({ where: { status: { not: "CLOSED" } } }),
    prisma.aiAnalysis.count(),
    prisma.lead.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.aiAnalysis.findMany({
      orderBy: [{ leadId: "asc" }, { createdAt: "desc" }],
      select: { leadId: true, score: true },
    }),
    prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { company: true },
    }),
    prisma.aiAnalysis.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { lead: { include: { company: true } } },
    }),
  ])

  // Keep only each lead's most recent analysis score (rows are pre-sorted
  // newest-first within each leadId group).
  const latestScoreByLead = new Map<string, number>()
  for (const row of latestScoreRows) {
    if (!latestScoreByLead.has(row.leadId)) {
      latestScoreByLead.set(row.leadId, row.score)
    }
  }
  const highScoreLeadCount = Array.from(latestScoreByLead.values()).filter(
    (score) => score > 75
  ).length

  const statusCounts = leadStatuses.reduce(
    (acc, status) => {
      acc[status] =
        statusGroups.find((group) => group.status === status)?._count._all ?? 0
      return acc
    },
    {} as Record<(typeof leadStatuses)[number], number>
  )

  const activity: ActivityItem[] = [
    ...recentLeads.map((lead) => ({
      id: lead.id,
      type: "lead" as const,
      leadId: lead.id,
      leadName: `${lead.firstName} ${lead.lastName ?? ""}`.trim(),
      companyName: lead.company.name,
      detail: "Yeni lead eklendi",
      date: lead.createdAt,
    })),
    ...recentAnalyses.map((analysis) => ({
      id: analysis.id,
      type: "analysis" as const,
      leadId: analysis.leadId,
      leadName: `${analysis.lead.firstName} ${analysis.lead.lastName ?? ""}`.trim(),
      companyName: analysis.lead.company.name,
      detail: `AI analizi tamamlandı · Skor: ${analysis.score}`,
      date: analysis.createdAt,
    })),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 8)

  const stats = [
    {
      label: "Toplam Proje Sayısı",
      value: projectCount,
      icon: FolderKanban,
    },
    {
      label: "Toplam Aktif Lead Sayısı",
      value: activeLeadCount,
      icon: Users,
    },
    {
      label: "Yüksek Skorlu Potansiyel Müşteriler",
      value: highScoreLeadCount,
      icon: TrendingUp,
    },
    {
      label: "Tamamlanan AI Analiz Sayısı",
      value: totalAnalysisCount,
      icon: Sparkles,
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Workspace overview</h1>
        <p className="text-sm text-muted-foreground">
          A snapshot of this workspace&apos;s projects, companies, and leads.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardDescription>{stat.label}</CardDescription>
                <stat.icon className="size-4 shrink-0 text-muted-foreground" />
              </div>
              <CardTitle className="text-3xl">{stat.value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pipeline Durum Dağılımı</CardTitle>
          <CardDescription>
            Lead&apos;lerin pipeline aşamalarına göre dağılımı.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PipelineDistribution counts={statusCounts} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Son Aktiviteler</CardTitle>
          <CardDescription>
            Son eklenen lead&apos;ler ve tamamlanan AI analizleri.
          </CardDescription>
        </CardHeader>
        <RecentActivity items={activity} />
      </Card>
    </div>
  )
}
