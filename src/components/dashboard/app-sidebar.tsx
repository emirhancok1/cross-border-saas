import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { CreditsBadge } from "@/components/dashboard/credits-badge"
import { NavMain } from "@/components/dashboard/nav-main"
import { NavUser } from "@/components/dashboard/nav-user"
import { WorkspaceSwitcher } from "@/components/dashboard/workspace-switcher"

export function AppSidebar({
  aiCredits,
  searchCredits,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  aiCredits: number
  searchCredits: number
}) {
  return (
    <Sidebar collapsible="icon" className="backdrop-blur-xl" {...props}>
      <SidebarHeader>
        <WorkspaceSwitcher />
      </SidebarHeader>
      <SidebarContent>
        <NavMain />
      </SidebarContent>
      <SidebarFooter className="gap-2.5">
        <CreditsBadge aiCredits={aiCredits} searchCredits={searchCredits} />
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
