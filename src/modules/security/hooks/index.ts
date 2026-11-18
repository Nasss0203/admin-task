import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { activityLogApi } from "../api";
import type { AdminActivityListParams } from "../types";

export const activityLogQueryKeys = {
	all: ["admin", "activities"] as const,

	list: (params: AdminActivityListParams) =>
		[...activityLogQueryKeys.all, "list", params] as const,
};

export function useAdminActivities(params: AdminActivityListParams) {
	return useQuery({
		queryKey: activityLogQueryKeys.list(params),
		queryFn: () => activityLogApi.getActivities(params),
		placeholderData: keepPreviousData,
		staleTime: 30_000,
	});
}
