import { HandCoins, Percent, ShoppingBag, UserRound } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import { useAdminMarketplaceSalesOverview } from "../hooks";
import { formatCurrency, formatNumber } from "../utils/billing-formatters";

export function BillingMarketplaceSalesCards() {
  const query = useAdminMarketplaceSalesOverview();
  const data = query.data;

  const money = (value: number | undefined) =>
    data && value !== undefined ? formatCurrency(value, data.currency) : "—";

  const metrics = [
    {
      label: "Commission revenue this month",
      value: money(data?.thisMonth.platformRevenue),
      detail: `${money(data?.allTime.platformRevenue)} all time`,
      icon: Percent,
      iconClassName: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Template sales this month",
      value: money(data?.thisMonth.grossSales),
      detail: `${money(data?.allTime.grossSales)} all time · paid by buyers`,
      icon: ShoppingBag,
      iconClassName: "bg-blue-50 text-blue-600",
    },
    {
      label: "Creator earnings this month",
      value: money(data?.thisMonth.creatorEarnings),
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
      {metrics.map(({ label, value, detail, icon: Icon, iconClassName }) => (
        <Card key={label} className="py-0 shadow-none">
          <CardContent className="flex items-start justify-between gap-4 p-5">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{label}</p>

              <p
                className={cn(
                  "mt-1 text-xl font-semibold tracking-tight",
                  query.isPending && "animate-pulse text-muted-foreground",
                )}
              >
                {query.isPending ? "—" : value}
              </p>

              <p className="mt-2 truncate text-[11px] text-muted-foreground">
                {query.isPending ? "Loading…" : detail}
              </p>
            </div>

            <div
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-xl",
                iconClassName,
              )}
            >
              <Icon className="size-4.5" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
