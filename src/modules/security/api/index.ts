import { apiClient } from "@/shared/api";

import type { AdminActivityList, AdminActivityListParams } from "../types";

export const activityLogApi = {
	getActivities(params: AdminActivityListParams): Promise<AdminActivityList> {
		return apiClient.get<AdminActivityList>("/admin/activities", { params });
	},
};
