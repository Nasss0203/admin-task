import { useTranslations } from "use-intl";

import { useFormat } from "@/i18n/use-format";
import { TrendChartCard, type TrendSeries } from "@/shared/components/TrendChartCard";
import { useTrendPeriod } from "@/shared/hooks/use-trend-period";

import { useAdminDashboardTrends } from "../hooks";

export function DashboardTrendCard() {
	const t = useTranslations("dashboard.trend");
	const format = useFormat();
	const series: TrendSeries[] = [
		{ key: "newUsers", label: t("newUsers"), color: "#3b82f6", type: "bar", format: format.number },
		{ key: "newWorkspaces", label: t("newWorkspaces"), color: "#8b5cf6", type: "bar", format: format.number },
		{ key: "newPages", label: t("newPages"), color: "#10b981", type: "line", axis: "right", format: format.number },
	];
	const { days, setDays } = useTrendPeriod();
	const trends = useAdminDashboardTrends(days);
	const totals = trends.data?.totals;

	return (
		<TrendChartCard
			title={t("title")}
			description={t("description")}
			data={trends.data?.byDay}
			series={series}
			days={days}
			onDaysChange={setDays}
			isLoading={trends.isFetching}
			error={trends.error}
			summary={
				totals
					? t("summary", {
							users: totals.newUsers,
							workspaces: totals.newWorkspaces,
							pages: totals.newPages,
							days,
						})
					: null
			}
		/>
	);
}
