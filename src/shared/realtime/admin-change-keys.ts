import { billingQueryKeys } from "../../modules/billing/hooks/billing-query-keys.ts";
import { dashboardQueryKeys } from "../../modules/dashboard/hooks/dashboard-query-keys.ts";
import { publishedSitesQueryKeys } from "../../modules/published-sites/hooks/published-sites-query-keys.ts";

export function queryKeysForAdminChange(kind: unknown): readonly (readonly unknown[])[] {
	if (kind === "limit-requests") {
		return [billingQueryKeys.limitRequests().slice(0, -1), dashboardQueryKeys.overview()];
	}
	if (kind === "published-sites") {
		return [publishedSitesQueryKeys.all, dashboardQueryKeys.overview()];
	}
	return [];
}
