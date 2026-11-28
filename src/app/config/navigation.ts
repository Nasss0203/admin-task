import type { LucideIcon } from "lucide-react"
import {
  BellRing, Blocks, Bot, Building2, Command, CreditCard,
  FileStack, FolderKanban, Gauge, Inbox, LockKeyhole,
  ShieldCheck, Sparkles, Store, Users, Workflow,
} from "lucide-react"

export type NavigationItem = { label: string; href: string; icon: LucideIcon }
export type NavigationGroup = { label: string; items: NavigationItem[] }

export const adminNavigation: NavigationGroup[] = [
  { label: "Overview", items: [{ label: "Dashboard", href: "/", icon: Gauge }] },
  { label: "Platform", items: [
    { label: "Users", href: "/users", icon: Users },
    { label: "Workspaces", href: "/workspaces", icon: Building2 },
    { label: "Teamspaces", href: "/teamspaces", icon: FolderKanban },
  ] },
  { label: "Content", items: [
    { label: "Content", href: "/content", icon: FileStack },
    { label: "Published sites", href: "/published-sites", icon: Blocks },
    { label: "Templates", href: "/templates", icon: Sparkles },
  ] },
  { label: "SaaS & operations", items: [
    { label: "Plans & billing", href: "/billing", icon: CreditCard },
    { label: "Requests", href: "/requests", icon: Inbox },
    { label: "Marketplace", href: "/marketplace", icon: Store },
    { label: "Notifications", href: "/notifications", icon: BellRing },
    { label: "Background jobs", href: "/jobs", icon: Workflow },
    { label: "AI operations", href: "/ai", icon: Bot },
  ] },
  { label: "Trust & system", items: [
    { label: "Audit & security", href: "/security", icon: ShieldCheck },
    { label: "Access control", href: "/access-control", icon: LockKeyhole },
  ] },
]

export const productIcon = Command
