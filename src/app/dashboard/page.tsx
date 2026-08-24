import { FolderKanban, Sparkles, TrendingUp, Users } from "lucide-react"
import { getTranslations } from "next-intl/server"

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
import { cn } from "@/lib/utils"
import { leadStatuses } from "@/lib/validations"

const accentStyles = {
  indigo: {
    glow: "bg-indigo-500/30",
    badge: "bg-indigo-500/15 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.4)]",
    trend: "text-emerald-400",
  },
  violet: {
    glow: "bg-violet-500/30",
    badge: "bg-violet-500/15 text-violet-300 shadow-[0_0_15px_rgba(139,92,246,0.4)]",
    trend: "text-violet-400",
  },
  emerald: {
    glow: "bg-emerald-500/30",
    badge: "bg-emerald-500/15 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.4)]",
    trend: "text-emerald-400",
  },
  pink: {
    glow: "bg-pink-500/30",
    badge: "bg-pink-500/15 text-pink-300 shadow-[0_0_15px_rgba(236,72,153,0.4)]",
    trend: "text-violet-400",
  },
} as const

export const dynamic = "force-dynamic"

export default async function WorkspaceOverviewPage() {
  const t = await getTranslations("Dashboard")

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
      companyCountry: lead.company.country,
      status: lead.status,
      detail: t("activity.newLeadDetail"),
      date: lead.createdAt,
    })),
    ...recentAnalyses.map((analysis) => ({
      id: analysis.id,
      type: "analysis" as const,
      leadId: analysis.leadId,
      leadName: `${analysis.lead.firstName} ${analysis.lead.lastName ?? ""}`.trim(),
      companyName: analysis.lead.company.name,
      companyCountry: analysis.lead.company.country,
      status: analysis.lead.status,
      detail: t("activity.analysisDetail", { score: analysis.score }),
      date: analysis.createdAt,
    })),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 8)

  const stats = [
    {
      label: t("stats.totalProjects"),
      value: projectCount,
      icon: FolderKanban,
      accent: "indigo" as const,
    },
    {
      label: t("stats.activeLeads"),
      value: activeLeadCount,
      icon: Users,
      accent: "violet" as const,
    },
    {
      label: t("stats.highScoreLeads"),
      value: highScoreLeadCount,
      icon: TrendingUp,
      accent: "emerald" as const,
    },
    {
      label: t("stats.completedAnalyses"),
      value: totalAnalysisCount,
      icon: Sparkles,
      accent: "pink" as const,
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const accent = accentStyles[stat.accent]
          return (
            <Card key={stat.label} className="relative overflow-hidden">
              <div
                className={cn(
                  "pointer-events-none absolute -top-10 -right-10 size-32 rounded-full blur-[60px]",
                  accent.glow
                )}
              />
              <CardHeader className="relative">
                <div className="flex items-center justify-between gap-2">
                  <CardDescription>{stat.label}</CardDescription>
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-xl",
                      accent.badge
                    )}
                  >
                    <stat.icon className="size-4" />
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <CardTitle className="text-4xl font-bold tracking-tight tabular-nums">
                    {stat.value}
                  </CardTitle>
                  <TrendingUp className={cn("size-4 shrink-0", accent.trend)} />
                </div>
              </CardHeader>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("pipeline.title")}</CardTitle>
          <CardDescription>{t("pipeline.subtitle")}</CardDescription>
        </CardHeader>
        <CardContent>
          <PipelineDistribution counts={statusCounts} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("activity.title")}</CardTitle>
          <CardDescription>{t("activity.subtitle")}</CardDescription>
        </CardHeader>
        <RecentActivity items={activity} />
      </Card>
    </div>
  )
}
