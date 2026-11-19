import { apiClient } from "@/shared/api";

import type {
	AdminActionList,
	AdminActionListParams,
	AdminActivityList,
	AdminActivityListParams,
	AdminSessionList,
	AdminSessionListParams,
	AdminSessionsOverview,
	AdminUserIpHistory,
	RevokedAdminSession,
	RevokedAdminUserSessions,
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

	getUserIpHistory(userId: string): Promise<AdminUserIpHistory> {
		return apiClient.get<AdminUserIpHistory>(`/admin/users/${userId}/ip-history`);
	},

	revokeSession(sessionId: string): Promise<RevokedAdminSession> {
		return apiClient.post<RevokedAdminSession>(
			`/admin/sessions/${sessionId}/revoke`,
		);
	},

	revokeUserSessions(userId: string): Promise<RevokedAdminUserSessions> {
		return apiClient.post<RevokedAdminUserSessions>(
			`/admin/users/${userId}/sessions/revoke`,
		);
	},
};

export const adminActionsApi = {
	getActions(params: AdminActionListParams): Promise<AdminActionList> {
		return apiClient.get<AdminActionList>("/admin/audit/actions", { params });
	},
};
