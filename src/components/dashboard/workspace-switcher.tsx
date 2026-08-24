"use client"

import Link from "next/link"
import { Globe2 } from "lucide-react"
import { useTranslations } from "next-intl"

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function WorkspaceSwitcher() {
  const t = useTranslations("Sidebar")

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          size="lg"
          className="hover:bg-transparent active:bg-transparent"
          render={<Link href="/dashboard" />}
        >
          <span className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 shadow-[0_0_15px_rgba(139,92,246,0.5)]">
            <Globe2 className="size-4 text-white" />
          </span>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold">
              FOREM <span className="text-violet-400">CrossBorder</span>
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {t("workspaceLabel")}
            </span>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
