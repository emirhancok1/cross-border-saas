import { Search, Sparkles } from "lucide-react"

import { cn } from "@/lib/utils"

// Mirrors the Workspace model's schema defaults (aiCredits/searchCredits) —
// there's no paid-tier system yet, so these are the fixed plan ceilings.
const AI_CREDITS_MAX = 100
const SEARCH_CREDITS_MAX = 500

function CreditBar({
  label,
  icon: Icon,
  value,
  max,
  barClassName,
  glowClassName,
}: {
  label: string
  icon: typeof Sparkles
  value: number
  max: number
  barClassName: string
  glowClassName: string
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  const isLow = value <= max * 0.1

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="flex items-center gap-1 text-muted-foreground">
          <Icon className="size-3" />
          {label}
        </span>
        <span
          className={cn(
            "font-semibold tabular-nums",
            isLow ? "text-destructive" : "text-foreground"
          )}
        >
          {value}/{max}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/60 ring-1 ring-white/10">
        <div
          className={cn("h-full rounded-full transition-all", barClassName, glowClassName)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export function CreditsBadge({
  aiCredits,
  searchCredits,
}: {
  aiCredits: number
  searchCredits: number
}) {
  return (
    <div className="flex flex-col gap-2.5 rounded-lg border border-slate-800 bg-slate-900/50 p-2.5 group-data-[collapsible=icon]:hidden">
      <CreditBar
        label="AI Kredisi"
        icon={Sparkles}
        value={aiCredits}
        max={AI_CREDITS_MAX}
        barClassName="bg-gradient-to-r from-indigo-500 to-purple-500"
        glowClassName="shadow-[0_0_8px_rgba(139,92,246,0.6)]"
      />
      <CreditBar
        label="Arama Kredisi"
        icon={Search}
        value={searchCredits}
        max={SEARCH_CREDITS_MAX}
        barClassName="bg-gradient-to-r from-cyan-500 to-blue-500"
        glowClassName="shadow-[0_0_8px_rgba(34,211,238,0.6)]"
      />
    </div>
  )
}
