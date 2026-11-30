import { HandCoins, Percent, ShoppingBag, UserRound } from "lucide-react";
import { useTranslations } from "use-intl";

import { Card, CardContent } from "@/components/ui/card";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";
import { StatCard } from "@/shared/components/StatCard";

import { useAdminMarketplaceSalesOverview } from "../hooks";

export function BillingMarketplaceSalesCards() {
  const t = useTranslations("billing.salesOverview");
  const tCommon = useTranslations("common");
  const format = useFormat();
  const errorText = useApiErrorMessage();
  const query = useAdminMarketplaceSalesOverview();
  const data = query.data;

  const money = (value: number | undefined) =>
    data && value !== undefined
      ? format.compactCurrency(value, data.currency)
      : "—";

  const exactMoney = (value: number | undefined) =>
    data && value !== undefined
      ? format.currency(value, data.currency)
      : undefined;

  const metrics = [
    {
      id: "commission",
      label: t("commission"),
      value: money(data?.thisMonth.platformRevenue),
      valueTitle: exactMoney(data?.thisMonth.platformRevenue),
      detail: t("allTime", { value: money(data?.allTime.platformRevenue) }),
      icon: Percent,
      iconClassName: "bg-emerald-50 text-emerald-600",
    },
    {
      id: "sales",
      label: t("sales"),
      value: money(data?.thisMonth.grossSales),
      valueTitle: exactMoney(data?.thisMonth.grossSales),
      detail: t("salesAllTime", { value: money(data?.allTime.grossSales) }),
      icon: ShoppingBag,
      iconClassName: "bg-blue-50 text-blue-600",
    },
    {
      id: "earnings",
      label: t("earnings"),
      value: money(data?.thisMonth.creatorEarnings),
      valueTitle: exactMoney(data?.thisMonth.creatorEarnings),
      detail: t("earningsAllTime", {
        value: money(data?.allTime.creatorEarnings),
      }),
      icon: UserRound,
      iconClassName: "bg-violet-50 text-violet-600",
    },
    {
      id: "orders",
      label: t("orders"),
      value: data ? format.number(data.thisMonth.paidPurchases) : "—",
      detail: data
        ? t("allTime", { value: format.number(data.allTime.paidPurchases) })
        : t("ordersHint"),
      icon: HandCoins,
      iconClassName: "bg-amber-50 text-amber-600",
    },
  ];

  if (query.isError) {
    return (
      <Card className="border-rose-200 bg-rose-50/50 shadow-none">
        <CardContent className="p-4 text-sm text-rose-700">
          {errorText(query.error, t("loadFailed"))}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map(({ id, ...metric }) => (
        <StatCard
          key={id}
          {...metric}
          detail={query.isPending ? tCommon("loading") : metric.detail}
          isLoading={query.isPending}
        />
      ))}
    </div>
  );
}
