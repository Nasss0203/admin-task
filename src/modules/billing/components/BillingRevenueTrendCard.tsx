import { TrendChartCard, type TrendSeries } from "@/shared/components/TrendChartCard";
import { useTrendPeriod } from "@/shared/hooks/use-trend-period";

import { useAdminBillingRevenueTrend } from "../hooks";
import {
  formatCurrency,
  formatNumber,
} from "../utils/billing-formatters";

export function BillingRevenueTrendCard() {
  const { days, setDays } = useTrendPeriod();
  const trend = useAdminBillingRevenueTrend(days);
  const currency = trend.data?.currency ?? "VND";
  const totals = trend.data?.totals;

  const series: TrendSeries[] = [
    {
      key: "paidRevenue",
      label: "Paid revenue",
      color: "#10b981",
      type: "bar",
      format: (value) => formatCurrency(value, currency),
    },
    {
      key: "paidOrders",
      label: "Paid orders",
      color: "#3b82f6",
      type: "line",
      axis: "right",
      format: formatNumber,
    },
    {
      key: "failedOrders",
      label: "Failed or expired orders",
      color: "#f43f5e",
      type: "line",
      axis: "right",
      format: formatNumber,
    },
  ];

  return (
    <TrendChartCard
      title="Revenue per day"
      description="Paid VND payment orders by payment day (left axis); paid and failed or expired orders (right axis). Days are UTC."
      data={trend.data?.byDay}
      series={series}
      days={days}
      onDaysChange={setDays}
      isLoading={trend.isFetching}
      error={trend.error}
      summary={
        totals
          ? `${formatCurrency(totals.paidRevenue, currency)} from ${formatNumber(totals.paidOrders)} paid orders · ${formatNumber(totals.failedOrders)} failed or expired in the last ${days} days`
          : null
      }
    />
  );
}
