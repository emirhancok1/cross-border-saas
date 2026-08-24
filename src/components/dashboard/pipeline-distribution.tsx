import { CheckCircle2, CircleDot, Flag, MessageCircle, Search } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { cn } from "@/lib/utils"
import { leadStatuses } from "@/lib/validations"

type LeadStatusKey = (typeof leadStatuses)[number]

const statusColorClass: Record<LeadStatusKey, string> = {
  NEW: "bg-chart-1",
  RESEARCHING: "bg-chart-2",
  CONTACTED: "bg-chart-3",
  QUALIFIED: "bg-chart-4",
  CLOSED: "bg-chart-5",
}

const statusGlowStyle: Record<LeadStatusKey, string> = {
  NEW: "shadow-[0_0_10px_rgba(99,102,241,0.7)]",
  RESEARCHING: "shadow-[0_0_10px_rgba(168,85,247,0.7)]",
  CONTACTED: "shadow-[0_0_10px_rgba(236,72,153,0.7)]",
  QUALIFIED: "shadow-[0_0_10px_rgba(34,211,238,0.7)]",
  CLOSED: "shadow-[0_0_10px_rgba(16,185,129,0.7)]",
}

export const statusBadgeClass: Record<LeadStatusKey, string> = {
  NEW: "bg-indigo-500/10 text-indigo-300 ring-1 ring-indigo-500/20",
  RESEARCHING: "bg-purple-500/10 text-purple-300 ring-1 ring-purple-500/20",
  CONTACTED: "bg-pink-500/10 text-pink-300 ring-1 ring-pink-500/20",
  QUALIFIED: "bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-500/20",
  CLOSED: "bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/20",
}

const statusIcons: Record<LeadStatusKey, typeof CircleDot> = {
  NEW: CircleDot,
  RESEARCHING: Search,
  CONTACTED: MessageCircle,
  QUALIFIED: CheckCircle2,
  CLOSED: Flag,
}

export async function PipelineDistribution({
  counts,
}: {
  counts: Record<LeadStatusKey, number>
}) {
  const t = await getTranslations("Dashboard.pipeline")
  const tStatus = await getTranslations("Common.leadStatus")
  const total = leadStatuses.reduce((sum, status) => sum + counts[status], 0)

  if (total === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        {t("empty")}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex h-4 w-full gap-1 overflow-hidden rounded-full bg-slate-900/60 ring-1 ring-white/10">
        {leadStatuses.map((status) => {
          const count = counts[status]
          if (count === 0) return null
          const pct = (count / total) * 100
          return (
            <div
              key={status}
              className={cn(
                "rounded-full",
                statusColorClass[status],
                statusGlowStyle[status]
              )}
              style={{ width: `${pct}%` }}
              title={`${tStatus(status)}: ${count}`}
            />
          )
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        {leadStatuses.map((status) => {
          const StatusIcon = statusIcons[status]
          return (
            <div
              key={status}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                statusBadgeClass[status]
              )}
            >
              <StatusIcon className="size-3" />
              <span>{tStatus(status)}</span>
              <span className="font-semibold tabular-nums">{counts[status]}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
