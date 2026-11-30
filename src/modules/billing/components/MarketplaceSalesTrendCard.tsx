import { useTranslations } from "use-intl";

import { useFormat } from "@/i18n/use-format";
import { TrendChartCard, type TrendSeries } from "@/shared/components/TrendChartCard";
import { useTrendPeriod } from "@/shared/hooks/use-trend-period";

import { useAdminMarketplaceSalesTrend } from "../hooks";

export function MarketplaceSalesTrendCard() {
  const t = useTranslations("billing.salesTrend");
  const format = useFormat();
  const { days, setDays } = useTrendPeriod();
  const trend = useAdminMarketplaceSalesTrend(days);
  const currency = trend.data?.currency ?? "VND";
  const totals = trend.data?.totals;
  const money = (value: number) => format.currency(value, currency);

  const series: TrendSeries[] = [
    {
      key: "grossSales",
      label: t("sales"),
      color: "#3b82f6",
      type: "bar",
      format: money,
    },
    {
      key: "platformFees",
      label: t("commission"),
      color: "#10b981",
      type: "line",
      format: money,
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
              sales: money(totals.grossSales),
              orders: totals.orders,
              commission: money(totals.platformFees),
              days,
            })
          : null
      }
    />
  );
}
