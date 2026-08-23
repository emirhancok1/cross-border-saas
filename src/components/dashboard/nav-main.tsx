"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { dashboardNavItems } from "@/lib/dashboard-nav"

export function NavMain() {
  const pathname = usePathname()

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Platform</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {dashboardNavItems.map((item) => {
            const isActive =
              item.url === "/dashboard"
                ? pathname === item.url
                : pathname.startsWith(item.url)

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  isActive={isActive}
                  tooltip={item.title}
                  className="h-8 gap-2 rounded-md border-l-2 border-l-transparent pl-[calc(0.5rem-2px)] text-[13px] data-active:border-l-violet-500 data-active:bg-violet-500/10 data-active:text-violet-300 data-active:shadow-[inset_2px_0_10px_-4px_rgba(139,92,246,0.7)] [&_svg]:size-[15px] data-active:[&_svg]:text-violet-400 data-active:[&_svg]:drop-shadow-[0_0_4px_rgba(139,92,246,0.8)]"
                  render={
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  }
                />
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
