import { useTranslations } from "use-intl";

import { useFormat } from "@/i18n/use-format";
import { TrendChartCard, type TrendSeries } from "@/shared/components/TrendChartCard";
import { useTrendPeriod } from "@/shared/hooks/use-trend-period";

import { useAdminBillingRevenueTrend } from "../hooks";

export function BillingRevenueTrendCard() {
  const t = useTranslations("billing.revenueTrend");
  const format = useFormat();
  const { days, setDays } = useTrendPeriod();
  const trend = useAdminBillingRevenueTrend(days);
  const currency = trend.data?.currency ?? "VND";
  const totals = trend.data?.totals;

  const series: TrendSeries[] = [
    {
      key: "paidRevenue",
      label: t("paidRevenue"),
      color: "#10b981",
      type: "bar",
      format: (value) => format.currency(value, currency),
    },
    {
      key: "paidOrders",
      label: t("paidOrders"),
      color: "#3b82f6",
      type: "line",
      axis: "right",
      format: format.number,
    },
    {
      key: "failedOrders",
      label: t("failedOrders"),
      color: "#f43f5e",
      type: "line",
      axis: "right",
      format: format.number,
    },
  ];

  return (
    <TrendChartCard
      title={t("title")}
      description={t("description")}
      data={trend.data?.byDay}
      series={series}
      days={days}
      onDaysChange={setDays}
      isLoading={trend.isFetching}
      error={trend.error}
      summary={
        totals
          ? t("summary", {
              revenue: format.currency(totals.paidRevenue, currency),
              paid: totals.paidOrders,
              failed: totals.failedOrders,
              days,
            })
          : null
      }
    />
  );
}
