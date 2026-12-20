import { apiClient } from "@/shared/api";

import type { AdminNotificationOverview, NotificationPeriodDays } from "../types";

export const notificationsApi = {
	getOverview(days: NotificationPeriodDays): Promise<AdminNotificationOverview> {
		return apiClient.get<AdminNotificationOverview>(
			"/admin/notifications/overview",
			{ params: { days } },
		);
	},
};
