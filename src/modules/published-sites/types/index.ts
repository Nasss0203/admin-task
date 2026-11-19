import type { PaginatedResult } from "@/shared/types/pagination.types";

export type AdminPublishedSiteStatusFilter =
	| "ACTIVE"
	| "DISABLED"
	| "MODERATED"
	| "ALL";

export interface AdminPublishedSitesOverview {
	sites: number;
	active: number;
	disabled: number;
	publicPages: number;
}

export interface AdminPublishedSite {
	id: string;
	subdomain: string;
	url: string | null;
	rootPage: { id: string; title: string };
	workspace: { id: string; name: string };
	creator: { id: string; email: string; username: string };
	allowUpdates: boolean;
	publicPages: number;
	lastPublishedAt: string | null;
	createdAt: string;
	disabledAt: string | null;
	moderation: AdminPublishedSiteModeration | null;
}

export interface AdminPublishedSiteModeration {
	disabledAt: string;
	disabledBy: { id: string; email: string; username: string } | null;
	reason: string | null;
}

export interface AdminPublishedSiteModerationResult {
	id: string;
	disabledAt: string | null;
	moderation: {
		disabledAt: string;
		disabledBy: string | null;
		reason: string | null;
	} | null;
}

export type AdminPublishedPageNotLiveReason =
	| "SITE_DISABLED"
	| "UNPUBLISHED"
	| "PAGE_IN_TRASH"
	| "NOT_REACHABLE";

export interface AdminPublishedSitePage {
	publicationId: string;
	pageId: string;
	title: string;
	path: string;
	publicationType: "DIRECT" | "INHERITED";
	includeDescendants: boolean;
	pageDeletedAt: string | null;
	publishedBy: { id: string; email: string; username: string };
	publishedAt: string;
	unpublishedAt: string | null;
	live: boolean;
	notLiveReason: AdminPublishedPageNotLiveReason | null;
}

export interface AdminPublishedSiteDetail {
	site: AdminPublishedSite;
	pages: AdminPublishedSitePage[];
}

export type AdminPublishedSiteList = PaginatedResult<AdminPublishedSite>;

export interface AdminPublishedSiteListParams {
	page?: number;
	limit?: number;
	search?: string;
	status?: AdminPublishedSiteStatusFilter;
}
