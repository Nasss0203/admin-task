import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";

import { activityLogApi, adminActionsApi, sessionsApi } from "../api";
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

export function useAdminActivities(params: AdminActivityListParams) {
	return useQuery({
		queryKey: activityLogQueryKeys.list(params),
		queryFn: () => activityLogApi.getActivities(params),
		placeholderData: keepPreviousData,
		staleTime: 30_000,
	});
}

export function useAdminSessionsOverview() {
	return useQuery({
		queryKey: sessionsQueryKeys.overview(),
		queryFn: () => sessionsApi.getOverview(),
		staleTime: 30_000,
	});
}

export function useAdminSessions(params: AdminSessionListParams) {
	return useQuery({
		queryKey: sessionsQueryKeys.list(params),
		queryFn: () => sessionsApi.getSessions(params),
		placeholderData: keepPreviousData,
		staleTime: 30_000,
	});
}

export function useAdminUserIpHistory(userId: string | null) {
	return useQuery({
		queryKey: sessionsQueryKeys.ipHistory(userId ?? ""),
		queryFn: () => sessionsApi.getUserIpHistory(userId ?? ""),
		enabled: userId !== null,
		staleTime: 30_000,
	});
}

export function useAdminLoginAttempts(params: AdminLoginAttemptListParams) {
	return useQuery({
		queryKey: sessionsQueryKeys.loginAttempts(params),
		queryFn: () => sessionsApi.getLoginAttempts(params),
		placeholderData: keepPreviousData,
		staleTime: 30_000,
	});
}

function useRefreshSessionsAfterRevoke() {
	const queryClient = useQueryClient();

	return () =>
		Promise.all([
			queryClient.invalidateQueries({ queryKey: sessionsQueryKeys.all }),
			queryClient.invalidateQueries({ queryKey: adminActionsQueryKeys.all }),
		]);
}

export function useRevokeAdminSession() {
	const refresh = useRefreshSessionsAfterRevoke();

	return useMutation({
		mutationFn: (sessionId: string) => sessionsApi.revokeSession(sessionId),
		onSuccess: refresh,
	});
}

export function useRevokeAdminUserSessions() {
	const refresh = useRefreshSessionsAfterRevoke();

	return useMutation({
		mutationFn: (userId: string) => sessionsApi.revokeUserSessions(userId),
		onSuccess: refresh,
	});
}

export const adminActionsQueryKeys = {
	all: ["admin", "audit-actions"] as const,

	list: (params: AdminActionListParams) =>
		[...adminActionsQueryKeys.all, "list", params] as const,
};

export function useAdminActions(params: AdminActionListParams) {
	return useQuery({
		queryKey: adminActionsQueryKeys.list(params),
		queryFn: () => adminActionsApi.getActions(params),
		placeholderData: keepPreviousData,
	});
}
