import type {
	AdminActionListParams,
	AdminActivityListParams,
	AdminLoginAttemptListParams,
	AdminSessionListParams,
} from "../types";

export const activityLogQueryKeys = {
	all: ["admin", "activities"] as const,

	list: (params: AdminActivityListParams) =>
		[...activityLogQueryKeys.all, "list", params] as const,
};

export const sessionsQueryKeys = {
	all: ["admin", "sessions"] as const,

	overview: () => [...sessionsQueryKeys.all, "overview"] as const,

	list: (params: AdminSessionListParams) =>
		[...sessionsQueryKeys.all, "list", params] as const,

	ipHistory: (userId: string) =>
		[...sessionsQueryKeys.all, "ip-history", userId] as const,

	loginAttempts: (params: AdminLoginAttemptListParams) =>
		[...sessionsQueryKeys.all, "login-attempts", params] as const,
};

export const adminActionsQueryKeys = {
	all: ["admin", "audit-actions"] as const,

	list: (params: AdminActionListParams) =>
		[...adminActionsQueryKeys.all, "list", params] as const,
};
