import type { AdminPublishedSiteListParams } from "../types";

export const publishedSitesQueryKeys = {
	all: ["admin", "published-sites"] as const,

	overview: () => [...publishedSitesQueryKeys.all, "overview"] as const,

	list: (params: AdminPublishedSiteListParams) =>
		[...publishedSitesQueryKeys.all, "list", params] as const,

	detail: (siteId: string) =>
		[...publishedSitesQueryKeys.all, "detail", siteId] as const,
};
