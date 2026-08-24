"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import { Check, Languages } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { locales, localeFlags, localeLabels } from "@/i18n/locales"
import { setLocale } from "@/lib/actions/locale"
import { cn } from "@/lib/utils"

export function LanguageSwitcher() {
  const locale = useLocale()
  const t = useTranslations("LanguageSwitcher")
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleSelect(next: string) {
    if (next === locale) return
    startTransition(async () => {
      await setLocale(next)
      router.refresh()
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={isPending}
        aria-label={t("label")}
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "gap-1.5 px-2 text-muted-foreground hover:text-foreground"
        )}
      >
        <Languages className="size-4" />
        <span className="text-xs font-medium uppercase">{locale}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={4}>
        {locales.map((option) => (
          <DropdownMenuItem key={option} onClick={() => handleSelect(option)}>
            <span>{localeFlags[option]}</span>
            <span className="flex-1">{localeLabels[option]}</span>
            {option === locale && <Check className="size-3.5" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
