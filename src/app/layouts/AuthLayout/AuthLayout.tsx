import { Command } from "lucide-react"
import { Outlet } from "react-router-dom"
import { useTranslations } from "use-intl"

import { Badge } from "@/components/ui/badge"
import { LocaleSwitcher } from "@/i18n/LocaleSwitcher"

export function AuthLayout() {
  const t = useTranslations("layout")

  return (
    <main className="flex min-h-svh flex-col bg-background">
      <header className="flex h-16 shrink-0 items-center border-b bg-card/90 px-5 sm:px-8">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3">
          <div className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Command className="size-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold tracking-tight">Taskmanly</p>
              <Badge variant="outline" className="h-5 px-1.5 text-[9px]">ADMIN</Badge>
            </div>
            <p className="text-[10px] text-muted-foreground">{t("tagline")}</p>
          </div>
          <div className="ml-auto">
            <LocaleSwitcher />
          </div>
        </div>
      </header>

      <section className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8 sm:py-10">
        <Outlet />
      </section>

      <footer className="flex shrink-0 flex-wrap items-center justify-center gap-x-5 gap-y-2 px-5 py-5 text-[11px] text-muted-foreground">
        <span>© 2026 Taskmanly</span>
      </footer>
    </main>
  )
}
