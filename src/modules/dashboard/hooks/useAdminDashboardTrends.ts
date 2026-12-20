import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { TrendPeriodDays } from "@/shared/hooks/use-trend-period";

import { dashboardApi } from "../api";
import { dashboardQueryKeys } from "./dashboard-query-keys";

export function useAdminDashboardTrends(days: TrendPeriodDays) {
	return useQuery({
		queryKey: dashboardQueryKeys.trends(days),
		queryFn: () => dashboardApi.getTrends(days),
		placeholderData: keepPreviousData,
		staleTime: 60_000,
	});
}
