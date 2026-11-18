import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { activityLogApi, adminActionsApi, sessionsApi } from "../api";
import type {
	AdminActionListParams,
	AdminActivityListParams,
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
