"use client"

import Link from "next/link"
import { Zap } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export function InsufficientCreditsDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border border-slate-800/80 bg-slate-950/95 backdrop-blur-md sm:max-w-sm">
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.35)]">
            <Zap className="size-6" />
          </span>
          <DialogTitle>Krediniz Bitti</DialogTitle>
          <DialogDescription className="text-balance">
            Krediniz bitti, paketinizi yükseltin.
          </DialogDescription>
          <div className="mt-2 flex w-full flex-col gap-2">
            <Link
              href="/#pricing"
              className={cn(buttonVariants(), "ai-gradient-btn w-full border-0")}
            >
              Paketi Yükselt
            </Link>
            <DialogClose
              className={cn(buttonVariants({ variant: "outline" }), "w-full")}
            >
              Kapat
            </DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
