"use client"

import { useState } from "react"
import { signIn, signOut, useSession } from "next-auth/react"
import { useTranslations } from "next-intl"
import { CheckCircle2, Loader2, Mail } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"

type OutlookState = { connected: boolean; loading: boolean }

export function IntegrationEmailCard() {
  const t = useTranslations("Settings.email")
  const { data: session, status } = useSession()
  const [outlook, setOutlook] = useState<OutlookState>({
    connected: false,
    loading: false,
  })

  const googleConnected = status === "authenticated"
  const googleLoading = status === "loading"

  function toggleOutlook() {
    if (outlook.connected) {
      setOutlook({ connected: false, loading: false })
      toast.success(t("toastDisconnected", { provider: "Microsoft Outlook" }))
      return
    }
    setOutlook({ connected: false, loading: true })
    // Demo-only simulated handshake — no Microsoft/Azure AD app is configured.
    setTimeout(() => {
      setOutlook({ connected: true, loading: false })
      toast.success(t("toastConnected", { provider: "Microsoft Outlook" }))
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
        {/* Google Workspace — real NextAuth OAuth flow */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-white/5 px-4 py-3">
          <div className="flex flex-col">
            <span className="text-sm font-medium">Google Workspace</span>
            {googleConnected && session?.user?.email && (
              <span className="truncate text-xs text-muted-foreground">
                {session.user.email}
              </span>
            )}
          </div>
          {googleConnected ? (
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/dashboard/settings" })}
              className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/20 transition-colors hover:bg-emerald-500/20"
            >
              <CheckCircle2 className="size-3.5" />
              {t("connected")}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl: "/dashboard/settings" })}
              disabled={googleLoading}
              className="ai-gradient-btn flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-70"
            >
              {googleLoading && <Loader2 className="size-3.5 animate-spin" />}
              {t("connectGoogle")}
            </button>
          )}
        </div>

        {/* Microsoft Outlook — demo toggle, no Azure AD app configured */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-white/5 px-4 py-3">
          <span className="text-sm font-medium">Microsoft Outlook</span>
          {outlook.connected ? (
            <button
              type="button"
              onClick={toggleOutlook}
              className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/20 transition-colors hover:bg-emerald-500/20"
            >
              <CheckCircle2 className="size-3.5" />
              {t("connected")}
            </button>
          ) : (
            <button
              type="button"
              onClick={toggleOutlook}
              disabled={outlook.loading}
              className={cn(
                "ai-gradient-btn flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-70"
              )}
            >
              {outlook.loading && <Loader2 className="size-3.5 animate-spin" />}
              {t("connectOutlook")}
            </button>
          )}
        </div>
      </div>

      <p className="mt-3 text-xs text-muted-foreground/70">{t("outlookDemoNote")}</p>
    </div>
  )
}
