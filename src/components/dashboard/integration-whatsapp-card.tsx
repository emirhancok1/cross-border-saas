"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { CheckCircle2, Loader2, MessageCircle, QrCode as QrCodeIcon } from "lucide-react"
import QRCode from "qrcode"
import { toast } from "sonner"

import { buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

const QR_TTL_SECONDS = 60

function randomToken() {
  return `forem-wa-demo-${Math.random().toString(36).slice(2, 10)}`
}

export function IntegrationWhatsAppCard() {
  const t = useTranslations("Settings.whatsapp")
  const [connected, setConnected] = useState(false)
  const [open, setOpen] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(QR_TTL_SECONDS)

  async function generateQr() {
    const dataUrl = await QRCode.toDataURL(randomToken(), {
      width: 220,
      margin: 1,
      color: { dark: "#1e1b4b", light: "#ffffff" },
    })
    setQrDataUrl(dataUrl)
    setSecondsLeft(QR_TTL_SECONDS)
  }

  useEffect(() => {
    if (!open) return
    generateQr()
    const interval = setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          generateQr()
          return QR_TTL_SECONDS
        }
        return current - 1
      })
    }, 1000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (!next) setQrDataUrl(null)
  }

  function handleDemoConnect() {
    setConnected(true)
    setOpen(false)
    toast.success(t("toastConnected"))
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-green-500/15 text-green-400 shadow-[0_0_18px_rgba(34,197,94,0.35)]">
          <MessageCircle className="size-5" />
        </span>
        <div>
          <h3 className="text-base font-semibold">{t("title")}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{t("description")}</p>
        </div>
      </div>

      <div className="mt-5">
        {connected ? (
          <button
            type="button"
            onClick={() => setConnected(false)}
            className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/20 transition-colors hover:bg-emerald-500/20"
          >
            <CheckCircle2 className="size-3.5" />
            {t("connected")}
          </button>
        ) : (
          <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger
              className={cn(buttonVariants(), "ai-gradient-btn gap-1.5 border-0")}
            >
              <QrCodeIcon className="size-4" />
              {t("connectButton")}
            </DialogTrigger>
            <DialogContent className="border border-slate-800/80 bg-slate-950/95 backdrop-blur-md sm:max-w-sm">
              <DialogTitle>{t("modalTitle")}</DialogTitle>
              <DialogDescription>{t("modalDescription")}</DialogDescription>
              <div className="flex flex-col items-center gap-3 py-2">
                <div className="rounded-xl border border-slate-800 bg-white p-3">
                  {qrDataUrl ? (
                    // Dynamically generated data URI — next/image doesn't apply here.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrDataUrl}
                      alt="WhatsApp bağlantı QR kodu"
                      width={200}
                      height={200}
                    />
                  ) : (
                    <div className="flex size-[200px] items-center justify-center">
                      <Loader2 className="size-6 animate-spin text-slate-400" />
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t("modalExpiry", { seconds: secondsLeft })}
                </p>
                <p className="text-center text-[11px] text-muted-foreground/60">
                  {t("modalDemoNote")}
                </p>
                <button
                  type="button"
                  onClick={handleDemoConnect}
                  className="mt-1 text-xs font-medium text-violet-300 hover:underline"
                >
                  {t("modalDemoConnect")}
                </button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  )
}
