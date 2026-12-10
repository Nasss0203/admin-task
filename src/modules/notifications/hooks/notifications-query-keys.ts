import type { NotificationPeriodDays } from "../types";

export const notificationsQueryKeys = {
	all: ["admin", "notifications"] as const,

	overview: (days: NotificationPeriodDays) =>
		[...notificationsQueryKeys.all, "overview", days] as const,
};
