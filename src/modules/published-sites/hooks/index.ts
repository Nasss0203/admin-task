import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";

import { publishedSitesApi } from "../api";
import type { AdminPublishedSiteListParams } from "../types";

export const publishedSitesQueryKeys = {
	all: ["admin", "published-sites"] as const,

	overview: () => [...publishedSitesQueryKeys.all, "overview"] as const,

	list: (params: AdminPublishedSiteListParams) =>
		[...publishedSitesQueryKeys.all, "list", params] as const,

	detail: (siteId: string) =>
		[...publishedSitesQueryKeys.all, "detail", siteId] as const,
};

export function useAdminPublishedSite(siteId: string) {
	return useQuery({
		queryKey: publishedSitesQueryKeys.detail(siteId),
		queryFn: () => publishedSitesApi.getSite(siteId),
		enabled: siteId !== "",
		staleTime: 30_000,
	});
}

export function useAdminPublishedSitesOverview() {
	return useQuery({
		queryKey: publishedSitesQueryKeys.overview(),
		queryFn: () => publishedSitesApi.getOverview(),
		staleTime: 30_000,
	});
}

export function useAdminPublishedSites(params: AdminPublishedSiteListParams) {
	return useQuery({
		queryKey: publishedSitesQueryKeys.list(params),
		queryFn: () => publishedSitesApi.getSites(params),
		placeholderData: keepPreviousData,
		staleTime: 30_000,
	});
}

function useRefreshPublishedSites() {
	const queryClient = useQueryClient();

	return () =>
		queryClient.invalidateQueries({ queryKey: publishedSitesQueryKeys.all });
}

export function useDisablePublishedSite() {
	const refresh = useRefreshPublishedSites();

	return useMutation({
		mutationFn: ({ siteId, reason }: { siteId: string; reason: string }) =>
			publishedSitesApi.disableSite(siteId, reason),
		onSuccess: refresh,
	});
}

export function useRestorePublishedSite() {
	const refresh = useRefreshPublishedSites();

	return useMutation({
		mutationFn: (siteId: string) => publishedSitesApi.restoreSite(siteId),
		onSuccess: refresh,
	});
}
