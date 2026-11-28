import { formatNumber } from "@/modules/billing/utils/billing-formatters";
import { TrendChartCard, type TrendSeries } from "@/shared/components/TrendChartCard";
import { useTrendPeriod } from "@/shared/hooks/use-trend-period";

import { useAdminDashboardTrends } from "../hooks";

const SERIES: TrendSeries[] = [
	{ key: "newUsers", label: "New users", color: "#3b82f6", type: "bar", format: formatNumber },
	{ key: "newWorkspaces", label: "New workspaces", color: "#8b5cf6", type: "bar", format: formatNumber },
	{ key: "newPages", label: "New pages", color: "#10b981", type: "line", axis: "right", format: formatNumber },
];

export function DashboardTrendCard() {
	const { days, setDays } = useTrendPeriod();
	const trends = useAdminDashboardTrends(days);
	const totals = trends.data?.totals;

	return (
		<TrendChartCard
			title='Platform growth'
			description='New users and workspaces (left axis) and new pages (right axis) per day, UTC. Deleted users and pages are not counted.'
			data={trends.data?.byDay}
			series={SERIES}
			days={days}
			onDaysChange={setDays}
			isLoading={trends.isFetching}
			error={trends.error}
			summary={
				totals
					? `${formatNumber(totals.newUsers)} new users · ${formatNumber(totals.newWorkspaces)} new workspaces · ${formatNumber(totals.newPages)} new pages in the last ${days} days`
					: null
			}
		/>
	);
}
