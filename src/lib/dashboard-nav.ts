import {
  Building2,
  ClipboardList,
  Inbox,
  KanbanSquare,
  Landmark,
  LayoutDashboard,
  FolderKanban,
  Users,
  type LucideIcon,
} from "lucide-react"

export type NavItem = {
  title: string
  url: string
  icon: LucideIcon
}

export const dashboardNavItems: NavItem[] = [
  { title: "Workspace", url: "/dashboard", icon: LayoutDashboard },
  { title: "Projects", url: "/dashboard/projects", icon: FolderKanban },
  { title: "Companies", url: "/dashboard/companies", icon: Building2 },
  { title: "Leads", url: "/dashboard/leads", icon: Users },
  { title: "Pipeline", url: "/dashboard/pipeline", icon: KanbanSquare },
  { title: "Inbox", url: "/dashboard/inbox", icon: Inbox },
  {
    title: "Investments & Real Estate",
    url: "/dashboard/investments",
    icon: Landmark,
  },
  { title: "Company Needs", url: "/dashboard/needs", icon: ClipboardList },
]
