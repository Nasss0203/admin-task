import { LoaderCircle } from "lucide-react"
import { useTranslations } from "use-intl"

export function AdminRouteFallback() {
  const t = useTranslations("access")

  return (
    <div className="grid min-h-svh place-items-center bg-background">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <LoaderCircle className="size-4 animate-spin text-primary" />
        {t("loadingWorkspace")}
      </div>
    </div>
  )
}
