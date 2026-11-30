import type { LucideIcon } from "lucide-react"
import {
  BellRing, Blocks, Bot, Building2, Command, CreditCard,
  Gauge, Inbox, LockKeyhole,
  ShieldCheck, Sparkles, Store, Users, Workflow,
} from "lucide-react"

import type { AppMessages } from "@/i18n/messages"

type NavigationMessages = AppMessages["navigation"]

export type NavigationItem = { id: keyof NavigationMessages["items"]; href: string; icon: LucideIcon }
export type NavigationGroup = { id: keyof NavigationMessages["groups"]; items: NavigationItem[] }

export const adminNavigation: NavigationGroup[] = [
  { id: "overview", items: [{ id: "dashboard", href: "/", icon: Gauge }] },
  { id: "platform", items: [
    { id: "users", href: "/users", icon: Users },
    { id: "workspaces", href: "/workspaces", icon: Building2 },
  ] },
  { id: "content", items: [
    { id: "publishedSites", href: "/published-sites", icon: Blocks },
    { id: "templates", href: "/templates", icon: Sparkles },
  ] },
  { id: "operations", items: [
    { id: "billing", href: "/billing", icon: CreditCard },
    { id: "requests", href: "/requests", icon: Inbox },
    { id: "marketplace", href: "/marketplace", icon: Store },
    { id: "ai", href: "/ai", icon: Bot },
    { id: "notifications", href: "/notifications", icon: BellRing },
    { id: "jobs", href: "/jobs", icon: Workflow },
  ] },
  { id: "trust", items: [
    { id: "security", href: "/security", icon: ShieldCheck },
    { id: "accessControl", href: "/access-control", icon: LockKeyhole },
  ] },
]

export const productIcon = Command
