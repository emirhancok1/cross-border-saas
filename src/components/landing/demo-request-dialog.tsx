"use client"

import { useState } from "react"
import { CheckCircle2 } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

export const demoServices = [
  { value: "tr-de-export", label: "TR-DE B2B İhracat" },
  { value: "real-estate", label: "Gayrimenkul Yatırımı" },
  { value: "company-setup", label: "Şirket Kurulumu" },
] as const

export type DemoServiceValue = (typeof demoServices)[number]["value"]

export function DemoRequestDialog({
  children,
  triggerClassName,
  defaultService,
}: {
  children: React.ReactNode
  triggerClassName?: string
  defaultService?: DemoServiceValue
}) {
  const [service, setService] = useState<string>(defaultService ?? "")
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
  }

  function handleOpenChange(open: boolean) {
    if (!open) {
      setTimeout(() => {
        setSubmitted(false)
        setService(defaultService ?? "")
      }, 200)
    }
  }

  return (
    <Dialog onOpenChange={handleOpenChange}>
      <DialogTrigger className={cn(buttonVariants(), triggerClassName)}>
        {children}
      </DialogTrigger>
      <DialogContent className="border border-slate-800/80 bg-slate-950/95 backdrop-blur-md sm:max-w-md">
        {submitted ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.35)]">
              <CheckCircle2 className="size-6" />
            </span>
            <DialogTitle>Talebiniz Alındı</DialogTitle>
            <DialogDescription className="text-balance">
              Demo talebiniz alındı, FOREM ekibi en kısa sürede sizinle
              iletişime geçecektir.
            </DialogDescription>
            <DialogClose
              className={cn(buttonVariants(), "ai-gradient-btn mt-2 border-0")}
            >
              Kapat
            </DialogClose>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Demo Randevusu Al</DialogTitle>
              <DialogDescription>
                Bilgilerinizi bırakın, FOREM ekibi sizi arayarak uygun bir demo
                zamanı planlasın.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="demo-name">Ad Soyad</Label>
                <Input id="demo-name" name="name" required placeholder="Ahmet Yılmaz" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="demo-company">Şirket Adı</Label>
                <Input
                  id="demo-company"
                  name="company"
                  required
                  placeholder="Örnek Ticaret A.Ş."
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="demo-email">Kurumsal E-posta</Label>
                <Input
                  id="demo-email"
                  name="email"
                  type="email"
                  required
                  placeholder="ahmet@sirket.com"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="demo-phone">Telefon</Label>
                <Input
                  id="demo-phone"
                  name="phone"
                  type="tel"
                  required
                  placeholder="+90 555 000 0000"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="demo-service">İlgilendiği Hizmet</Label>
                <Select
                  name="service"
                  value={service}
                  onValueChange={(value) => {
                    if (value) setService(value)
                  }}
                >
                  <SelectTrigger id="demo-service" className="w-full">
                    <SelectValue placeholder="Bir hizmet seçin">
                      {(itemValue: string) =>
                        demoServices.find((s) => s.value === itemValue)?.label ??
                        "Bir hizmet seçin"
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {demoServices.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="ai-gradient-btn mt-1 border-0">
                Demo Talebi Gönder
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
