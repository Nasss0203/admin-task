import { useTranslations } from "use-intl";

import { useAdminAccess } from "@/modules/auth/hooks";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { useAdminLimitRequests } from "../hooks";

export function PendingLimitRequestCount() {
  const t = useTranslations("billing.limitRequests");
  const { data: access } = useAdminAccess();
  const canRead =
    access?.permissions.includes(ADMIN_PERMISSIONS.BILLING_READ) ?? false;
  const { data } = useAdminLimitRequests("PENDING", canRead);
  const count = data?.length ?? 0;

  if (!canRead || count === 0) {
    return null;
  }

  return (
    <span
      className="ml-auto rounded-full bg-amber-100 px-1.5 text-xs font-medium text-amber-700"
      aria-label={t("pendingCount", { count })}
    >
      {count}
    </span>
  );
}
