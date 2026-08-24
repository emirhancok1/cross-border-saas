"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { CheckCircle2, Loader2, MessageCircle, QrCode as QrCodeIcon } from "lucide-react"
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

const POLL_INTERVAL_MS = 2000

export function IntegrationWhatsAppCard() {
  const t = useTranslations("Settings.whatsapp")
  const [connected, setConnected] = useState(false)
  const [open, setOpen] = useState(false)
  const [token, setToken] = useState<string | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(60)
  const [demoConnecting, setDemoConnecting] = useState(false)

  async function fetchQr() {
    setQrDataUrl(null)
    const response = await fetch("/api/whatsapp/qr")
    const data = await response.json()
    setToken(data.token)
    setQrDataUrl(data.qrDataUrl)
    setSecondsLeft(data.expiresInSeconds)
  }

  // Fetch a fresh QR whenever the modal opens.
  useEffect(() => {
    if (!open) return
    fetchQr()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Countdown; auto-regenerates the QR from the server once it expires.
  useEffect(() => {
    if (!open) return
    const interval = setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          fetchQr()
          return 60
        }
        return current - 1
      })
    }, 1000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Poll the real /api/whatsapp/status endpoint for a connection event.
  useEffect(() => {
    if (!open || !token) return
    const interval = setInterval(async () => {
      const response = await fetch(`/api/whatsapp/status?token=${token}`)
      if (!response.ok) return
      const data = await response.json()
      if (data.status === "connected") {
        setConnected(true)
        setOpen(false)
        toast.success(t("toastConnected"))
      }
    }, POLL_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [open, token, t])

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (!next) {
      setToken(null)
      setQrDataUrl(null)
    }
  }

  async function handleDemoConnect() {
    if (!token) return
    setDemoConnecting(true)
    try {
      await fetch("/api/whatsapp/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      })
      // The status poll above picks up the transition and closes the modal.
    } finally {
      setDemoConnecting(false)
    }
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
                    // Server-generated data URI (/api/whatsapp/qr) — next/image
                    // doesn't apply to a dynamically fetched data: URI.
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
                  disabled={demoConnecting || !token}
                  className="mt-1 flex items-center gap-1.5 text-xs font-medium text-violet-300 hover:underline disabled:opacity-60"
                >
                  {demoConnecting && <Loader2 className="size-3 animate-spin" />}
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
