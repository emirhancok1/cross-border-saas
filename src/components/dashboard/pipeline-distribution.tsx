import { cn } from "@/lib/utils"
import { leadStatuses, leadStatusLabels } from "@/lib/validations"

type LeadStatusKey = (typeof leadStatuses)[number]

const statusColorClass: Record<LeadStatusKey, string> = {
  NEW: "bg-chart-1",
  RESEARCHING: "bg-chart-2",
  CONTACTED: "bg-chart-3",
  QUALIFIED: "bg-chart-4",
  CLOSED: "bg-chart-5",
}

export function PipelineDistribution({
  counts,
}: {
  counts: Record<LeadStatusKey, number>
}) {
  const total = leadStatuses.reduce((sum, status) => sum + counts[status], 0)

  if (total === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        Henüz pipeline&apos;da lead yok.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-muted">
        {leadStatuses.map((status) => {
          const count = counts[status]
          if (count === 0) return null
          const pct = (count / total) * 100
          return (
            <div
              key={status}
              className={statusColorClass[status]}
              style={{ width: `${pct}%` }}
              title={`${leadStatusLabels[status]}: ${count}`}
            />
          )
        })}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        {leadStatuses.map((status) => (
          <div key={status} className="flex items-center gap-1.5 text-sm">
            <span
              className={cn("size-2 shrink-0 rounded-full", statusColorClass[status])}
            />
            <span className="text-muted-foreground">{leadStatusLabels[status]}</span>
            <span className="font-medium tabular-nums">{counts[status]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
