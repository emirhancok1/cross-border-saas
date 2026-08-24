import {
  Building2,
  ClipboardList,
  Inbox,
  KanbanSquare,
  Landmark,
  LayoutDashboard,
  FolderKanban,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react"

export type NavItemKey =
  | "workspace"
  | "projects"
  | "companies"
  | "leads"
  | "pipeline"
  | "inbox"
  | "investments"
  | "needs"
  | "settings"

export type NavItem = {
  titleKey: NavItemKey
  url: string
  icon: LucideIcon
}

export const dashboardNavItems: NavItem[] = [
  { titleKey: "workspace", url: "/dashboard", icon: LayoutDashboard },
  { titleKey: "projects", url: "/dashboard/projects", icon: FolderKanban },
  { titleKey: "companies", url: "/dashboard/companies", icon: Building2 },
  { titleKey: "leads", url: "/dashboard/leads", icon: Users },
  { titleKey: "pipeline", url: "/dashboard/pipeline", icon: KanbanSquare },
  { titleKey: "inbox", url: "/dashboard/inbox", icon: Inbox },
  {
    titleKey: "investments",
    url: "/dashboard/investments",
    icon: Landmark,
  },
  { titleKey: "needs", url: "/dashboard/needs", icon: ClipboardList },
  { titleKey: "settings", url: "/dashboard/settings", icon: Settings },
]
