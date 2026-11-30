import { ChevronDown, Menu } from "lucide-react"
import { useTranslations } from "use-intl"

import { AdminSidebar } from "./AdminSidebar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { LocaleSwitcher } from "@/i18n/LocaleSwitcher"
import { useLogout } from "@/modules/auth/hooks"
import { useAuthStore } from "@/modules/auth/store/auth-store"

export function AdminHeader() {
  const t = useTranslations("layout")
  const logoutMutation = useLogout()
  const { user } = useAuthStore()
  const displayName = user?.username || user?.email || t("adminFallbackName")
  const initials = displayName
    .split(/\s|@/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-card/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <Sheet>
        <SheetTrigger asChild><Button variant="outline" size="icon" className="lg:hidden" aria-label={t("openNavigation")}><Menu className="size-4" /></Button></SheetTrigger>
        <SheetContent side="left" className="w-[280px] border-none bg-sidebar p-0 [&>button]:text-white"><AdminSidebar className="h-full" /></SheetContent>
      </Sheet>
      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <LocaleSwitcher />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-10 gap-2 px-1.5 sm:px-2">
              <Avatar className="size-7"><AvatarFallback className="bg-primary text-[11px] font-semibold text-primary-foreground">{initials || "A"}</AvatarFallback></Avatar>
              <span className="hidden text-left sm:block"><span className="block max-w-40 truncate text-xs font-medium leading-4">{displayName}</span><span className="block text-[10px] text-muted-foreground">{t("administrator")}</span></span>
              <ChevronDown className="hidden size-3.5 text-muted-foreground sm:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>{t("adminAccount")}</DropdownMenuLabel><DropdownMenuSeparator />
            <DropdownMenuItem disabled={logoutMutation.isPending} onSelect={() => logoutMutation.mutate()}>{logoutMutation.isPending ? t("signingOut") : t("signOut")}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
