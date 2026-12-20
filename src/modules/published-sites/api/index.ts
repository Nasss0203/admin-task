import { apiClient } from "@/shared/api";

import type {
	AdminPublishedSiteDetail,
	AdminPublishedSiteList,
	AdminPublishedSiteListParams,
	AdminPublishedSiteModerationResult,
	AdminPublishedSitesOverview,
} from "../types";

export const publishedSitesApi = {
	getOverview(): Promise<AdminPublishedSitesOverview> {
		return apiClient.get<AdminPublishedSitesOverview>(
			"/admin/published-sites/overview",
		);
	},

	getSites(params: AdminPublishedSiteListParams): Promise<AdminPublishedSiteList> {
		return apiClient.get<AdminPublishedSiteList>("/admin/published-sites", {
			params,
		});
	},

	getSite(siteId: string): Promise<AdminPublishedSiteDetail> {
		return apiClient.get<AdminPublishedSiteDetail>(
			`/admin/published-sites/${encodeURIComponent(siteId)}`,
		);
	},

	disableSite(
		siteId: string,
		reason: string,
	): Promise<AdminPublishedSiteModerationResult> {
		return apiClient.post<AdminPublishedSiteModerationResult>(
			`/admin/published-sites/${encodeURIComponent(siteId)}/disable`,
			{ reason },
		);
	},

	restoreSite(siteId: string): Promise<AdminPublishedSiteModerationResult> {
		return apiClient.post<AdminPublishedSiteModerationResult>(
			`/admin/published-sites/${encodeURIComponent(siteId)}/restore`,
		);
	},
};
