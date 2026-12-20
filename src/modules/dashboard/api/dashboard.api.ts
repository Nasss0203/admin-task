import { apiClient } from "@/shared/api";
import type { TrendPeriodDays } from "@/shared/hooks/use-trend-period";

import type { AdminDashboardOverview, AdminDashboardTrend } from "../types";

export const dashboardApi = {
	getOverview(): Promise<AdminDashboardOverview> {
		return apiClient.get<AdminDashboardOverview>(
			"/admin/dashboard/overview",
		);
	},

	getTrends(days: TrendPeriodDays): Promise<AdminDashboardTrend> {
		return apiClient.get<AdminDashboardTrend>("/admin/dashboard/trends", {
			params: { days },
		});
	},
};
