import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { notificationsApi } from "../api";
import type { NotificationPeriodDays } from "../types";

export const notificationsQueryKeys = {
	all: ["admin", "notifications"] as const,

	overview: (days: NotificationPeriodDays) =>
		[...notificationsQueryKeys.all, "overview", days] as const,
};

export function useAdminNotificationOverview(days: NotificationPeriodDays) {
	return useQuery({
		queryKey: notificationsQueryKeys.overview(days),
		queryFn: () => notificationsApi.getOverview(days),
		placeholderData: keepPreviousData,
		staleTime: 30_000,
	});
}
