import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { notificationsApi } from "../api";
import type { NotificationPeriodDays } from "../types";

import { notificationsQueryKeys } from "./notifications-query-keys";

export { notificationsQueryKeys } from "./notifications-query-keys";

export function useAdminNotificationOverview(days: NotificationPeriodDays) {
	return useQuery({
		queryKey: notificationsQueryKeys.overview(days),
		queryFn: () => notificationsApi.getOverview(days),
		placeholderData: keepPreviousData,
		staleTime: 30_000,
	});
}
