import { CheckCircle2, Search } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { IntegrationEmailCard } from "@/components/dashboard/integration-email-card"
import { IntegrationWhatsAppCard } from "@/components/dashboard/integration-whatsapp-card"

export const dynamic = "force-dynamic"

export default async function SettingsPage() {
  const t = await getTranslations("Settings")

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <IntegrationEmailCard />
        <IntegrationWhatsAppCard />

        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 lg:col-span-2">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.35)]">
              <Search className="size-5" />
            </span>
            <div className="flex flex-1 flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold">
                  {t("leadSearch.title")}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t("leadSearch.description")}
                </p>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/20">
                <CheckCircle2 className="size-3.5" />
                {t("leadSearch.serviceName")} ({t("leadSearch.active")})
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
