import { HandCoins, Percent, ShoppingBag, UserRound } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { StatCard } from "@/shared/components/StatCard";

import { useAdminMarketplaceSalesOverview } from "../hooks";
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
} from "../utils/billing-formatters";

export function BillingMarketplaceSalesCards() {
  const query = useAdminMarketplaceSalesOverview();
  const data = query.data;

  const money = (value: number | undefined) =>
    data && value !== undefined
      ? formatCompactCurrency(value, data.currency)
      : "—";

  const exactMoney = (value: number | undefined) =>
    data && value !== undefined ? formatCurrency(value, data.currency) : undefined;

  const metrics = [
    {
      label: "Commission revenue this month",
      value: money(data?.thisMonth.platformRevenue),
      valueTitle: exactMoney(data?.thisMonth.platformRevenue),
      detail: `${money(data?.allTime.platformRevenue)} all time`,
      icon: Percent,
      iconClassName: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Template sales this month",
      value: money(data?.thisMonth.grossSales),
      valueTitle: exactMoney(data?.thisMonth.grossSales),
      detail: `${money(data?.allTime.grossSales)} all time · paid by buyers`,
      icon: ShoppingBag,
      iconClassName: "bg-blue-50 text-blue-600",
    },
    {
      label: "Creator earnings this month",
      value: money(data?.thisMonth.creatorEarnings),
      valueTitle: exactMoney(data?.thisMonth.creatorEarnings),
      detail: `${money(data?.allTime.creatorEarnings)} all time · owed to creators`,
      icon: UserRound,
      iconClassName: "bg-violet-50 text-violet-600",
    },
    {
      label: "Paid template orders this month",
      value: data ? formatNumber(data.thisMonth.paidPurchases) : "—",
      detail: data
        ? `${formatNumber(data.allTime.paidPurchases)} all time`
        : "Paid marketplace purchases",
      icon: HandCoins,
      iconClassName: "bg-amber-50 text-amber-600",
    },
  ];

  if (query.isError) {
    return (
      <Card className="border-rose-200 bg-rose-50/50 shadow-none">
        <CardContent className="p-4 text-sm text-rose-700">
          {query.error instanceof Error
            ? query.error.message
            : "Unable to load marketplace sales"}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <StatCard
          key={metric.label}
          {...metric}
          detail={query.isPending ? "Loading…" : metric.detail}
          isLoading={query.isPending}
        />
      ))}
    </div>
  );
}
