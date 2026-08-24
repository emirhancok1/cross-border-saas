import Link from "next/link"

import { LogoMark } from "@/components/landing/logo-mark"
import { DemoRequestDialog } from "@/components/landing/demo-request-dialog"

const linkClassName =
  "text-sm text-muted-foreground transition-colors hover:text-foreground"

const serviceTriggerClassName =
  "h-auto w-full justify-start rounded-none border-0 bg-transparent p-0 text-sm font-normal text-muted-foreground shadow-none hover:bg-transparent hover:text-foreground"

const platformLinks = [
  { label: "Features", href: "/#features" },
  { label: "Pipeline", href: "/dashboard/pipeline" },
  { label: "AI Matching", href: "/dashboard/needs" },
  { label: "Pricing", href: "/#pricing" },
]

const corporateLinks = [
  { label: "FOREM Hakkında", href: "/about" },
  { label: "İletişim", href: "mailto:merhaba@forem.ai" },
  { label: "Gizlilik Politikası", href: "/privacy" },
]

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-background/60">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          {/* Left: brand */}
          <div className="flex flex-col gap-4">
            <LogoMark />
            <p className="max-w-sm text-sm text-muted-foreground">
              Türkiye ve Almanya arasındaki sınır ötesi B2B ticaret ve yatırım
              platformu.
            </p>
            <p className="text-xs text-muted-foreground/60">
              © 2026 FOREM AI
            </p>
          </div>

          {/* Right: link columns */}
          <div className="grid gap-10 sm:grid-cols-3">
            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold tracking-wide text-foreground uppercase">
                Platform
              </span>
              <ul className="flex flex-col gap-2.5">
                {platformLinks.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className={linkClassName}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold tracking-wide text-foreground uppercase">
                Hizmetler
              </span>
              <ul className="flex flex-col gap-2.5">
                <li>
                  <DemoRequestDialog
                    defaultService="tr-de-export"
                    triggerClassName={serviceTriggerClassName}
                  >
                    Almanya B2B İhracat
                  </DemoRequestDialog>
                </li>
                <li>
                  <DemoRequestDialog
                    defaultService="real-estate"
                    triggerClassName={serviceTriggerClassName}
                  >
                    Türkiye Gayrimenkul Yatırımı
                  </DemoRequestDialog>
                </li>
                <li>
                  <DemoRequestDialog
                    defaultService="company-setup"
                    triggerClassName={serviceTriggerClassName}
                  >
                    Şirket Kurulumu
                  </DemoRequestDialog>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold tracking-wide text-foreground uppercase">
                Kurumsal
              </span>
              <ul className="flex flex-col gap-2.5">
                {corporateLinks.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className={linkClassName}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
