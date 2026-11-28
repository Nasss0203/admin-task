import { TrendChartCard, type TrendSeries } from "@/shared/components/TrendChartCard";
import { useTrendPeriod } from "@/shared/hooks/use-trend-period";

import { useAdminMarketplaceSalesTrend } from "../hooks";
import {
  formatCurrency,
  formatNumber,
} from "../utils/billing-formatters";

export function MarketplaceSalesTrendCard() {
  const { days, setDays } = useTrendPeriod();
  const trend = useAdminMarketplaceSalesTrend(days);
  const currency = trend.data?.currency ?? "VND";
  const totals = trend.data?.totals;
  const money = (value: number) => formatCurrency(value, currency);

  const series: TrendSeries[] = [
    {
      key: "grossSales",
      label: "Template sales",
      color: "#3b82f6",
      type: "bar",
      format: money,
    },
    {
      key: "platformFees",
      label: "Platform commission",
      color: "#10b981",
      type: "line",
      format: money,
    },
  ];

  return (
    <TrendChartCard
      title="Template sales per day"
      description="Paid template purchases by payment day and the commission the platform kept. Days are UTC."
      data={trend.data?.byDay}
      series={series}
      days={days}
      onDaysChange={setDays}
      isLoading={trend.isFetching}
      error={trend.error}
      summary={
        totals
          ? `${money(totals.grossSales)} from ${formatNumber(totals.orders)} paid orders · ${money(totals.platformFees)} commission in the last ${days} days`
          : null
      }
    />
  );
}
