import { apiClient } from "@/shared/api";

import type {
	AdminActionList,
	AdminActionListParams,
	AdminActivityList,
	AdminActivityListParams,
	AdminSessionList,
	AdminSessionListParams,
	AdminSessionsOverview,
} from "../types";

export const activityLogApi = {
	getActivities(params: AdminActivityListParams): Promise<AdminActivityList> {
		return apiClient.get<AdminActivityList>("/admin/activities", { params });
	},
};

export const sessionsApi = {
	getOverview(): Promise<AdminSessionsOverview> {
		return apiClient.get<AdminSessionsOverview>("/admin/sessions/overview");
	},

	getSessions(params: AdminSessionListParams): Promise<AdminSessionList> {
		return apiClient.get<AdminSessionList>("/admin/sessions", { params });
	},
};

export const adminActionsApi = {
	getActions(params: AdminActionListParams): Promise<AdminActionList> {
		return apiClient.get<AdminActionList>("/admin/audit/actions", { params });
	},
};
