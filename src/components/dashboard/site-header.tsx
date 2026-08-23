"use client"

import { usePathname } from "next/navigation"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { dashboardNavItems } from "@/lib/dashboard-nav"

export function SiteHeader() {
  const pathname = usePathname()
  const activeItem =
    [...dashboardNavItems]
      .sort((a, b) => b.url.length - a.url.length)
      .find((item) => pathname.startsWith(item.url)) ?? dashboardNavItems[0]

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/80 bg-background/70 px-4 backdrop-blur-md">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage>{activeItem.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </header>
  )
}
