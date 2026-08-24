"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { CheckCircle2, Loader2, Mail } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"

type Provider = "google" | "outlook"

const providers: { key: Provider; labelKey: "connectGoogle" | "connectOutlook"; name: string }[] = [
  { key: "google", labelKey: "connectGoogle", name: "Google Workspace" },
  { key: "outlook", labelKey: "connectOutlook", name: "Microsoft Outlook" },
]

export function IntegrationEmailCard() {
  const t = useTranslations("Settings.email")
  const [connected, setConnected] = useState<Record<Provider, boolean>>({
    google: false,
    outlook: false,
  })
  const [loading, setLoading] = useState<Provider | null>(null)

  function toggle(provider: Provider, name: string) {
    if (connected[provider]) {
      setConnected((prev) => ({ ...prev, [provider]: false }))
      toast.success(t("toastDisconnected", { provider: name }))
      return
    }
    setLoading(provider)
    // Demo-only simulated handshake — no real OAuth app is configured.
    setTimeout(() => {
      setConnected((prev) => ({ ...prev, [provider]: true }))
      setLoading(null)
      toast.success(t("toastConnected", { provider: name }))
    }, 800)
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-violet-300 shadow-[0_0_18px_rgba(139,92,246,0.35)]">
          <Mail className="size-5" />
        </span>
        <div>
          <h3 className="text-base font-semibold">{t("title")}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{t("description")}</p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2.5">
        {providers.map((provider) => {
          const isConnected = connected[provider.key]
          const isLoading = loading === provider.key
          return (
            <div
              key={provider.key}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-white/5 px-4 py-3"
            >
              <span className="text-sm font-medium">{provider.name}</span>
              {isConnected ? (
                <button
                  type="button"
                  onClick={() => toggle(provider.key, provider.name)}
                  className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/20 transition-colors hover:bg-emerald-500/20"
                >
                  <CheckCircle2 className="size-3.5" />
                  {t("connected")}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => toggle(provider.key, provider.name)}
                  disabled={isLoading}
                  className={cn(
                    "ai-gradient-btn flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-70"
                  )}
                >
                  {isLoading && <Loader2 className="size-3.5 animate-spin" />}
                  {t(provider.labelKey)}
                </button>
              )}
            </div>
          )
        })}
      </div>

      <p className="mt-3 text-xs text-muted-foreground/70">{t("demoNote")}</p>
    </div>
  )
}
