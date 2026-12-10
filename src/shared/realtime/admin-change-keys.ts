import { accessControlQueryKeys } from "../../modules/access-control/hooks/access-control-query-keys.ts";
import { billingQueryKeys } from "../../modules/billing/hooks/billing-query-keys.ts";
import { dashboardQueryKeys } from "../../modules/dashboard/hooks/dashboard-query-keys.ts";
import { jobsQueryKeys } from "../../modules/jobs/hooks/jobs-query-keys.ts";
import { notificationsQueryKeys } from "../../modules/notifications/hooks/notifications-query-keys.ts";
import { publishedSitesQueryKeys } from "../../modules/published-sites/hooks/published-sites-query-keys.ts";
import {
	activityLogQueryKeys,
	adminActionsQueryKeys,
	sessionsQueryKeys,
} from "../../modules/security/hooks/security-query-keys.ts";
import {
	marketplaceTemplatesQueryKeys,
	templateCategoriesQueryKeys,
} from "../../modules/templates/hooks/templates-query-keys.ts";
import { usersQueryKeys } from "../../modules/users/hooks/users-query-keys.ts";
import { workspacesQueryKeys } from "../../modules/workspaces/hooks/workspaces-query-keys.ts";

type QueryKeys = readonly (readonly unknown[])[];

const QUERY_KEYS_BY_KIND: Readonly<Record<string, QueryKeys>> = {
	users: [
		usersQueryKeys.all,
		accessControlQueryKeys.roles().slice(0, -1),
		dashboardQueryKeys.all,
	],
	workspaces: [workspacesQueryKeys.all, dashboardQueryKeys.all],
	security: [sessionsQueryKeys.all, adminActionsQueryKeys.all],
	activities: [activityLogQueryKeys.all],
	billing: [billingQueryKeys.all, dashboardQueryKeys.all],
	"limit-requests": [
		billingQueryKeys.limitRequests().slice(0, -1),
		dashboardQueryKeys.all,
	],
	templates: [
		marketplaceTemplatesQueryKeys.all,
		templateCategoriesQueryKeys.list().slice(0, -1),
		billingQueryKeys.all,
		dashboardQueryKeys.all,
	],
	"published-sites": [publishedSitesQueryKeys.all, dashboardQueryKeys.all],
	notifications: [notificationsQueryKeys.all],
	jobs: [jobsQueryKeys.all],
};

export function queryKeysForAdminChange(kind: unknown): QueryKeys {
	return typeof kind === "string" && Object.hasOwn(QUERY_KEYS_BY_KIND, kind)
		? QUERY_KEYS_BY_KIND[kind]
		: [];
}
