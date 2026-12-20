import type { PaginatedResult } from "@/shared/types/pagination.types";

export const ACTIVITY_ENTITY_TYPES = [
	"PAGE",
	"PAGE_BLOCK",
	"DATABASE",
	"DATABASE_ROW",
	"COMMENT",
	"ATTACHMENT",
	"WORKSPACE",
	"TEAMSPACE",
	"PROJECT",
	"TASK",
	"SPRINT",
] as const;

export type AdminActivityEntityType = (typeof ACTIVITY_ENTITY_TYPES)[number];

export interface AdminActivity {
	id: string;
	action: string;
	entityType: AdminActivityEntityType;
	entityId: string;
	field: string | null;
	isSystem: boolean;
	createdAt: string;
	actor: { id: string; username: string; email: string } | null;
	workspace: { id: string; name: string | null };
	page: { id: string; title: string | null } | null;
}

export type AdminActivityList = PaginatedResult<AdminActivity> & {
	from: string;
	to: string;
};

export interface AdminActivityListParams {
	page?: number;
	limit?: number;
	from: string;
	to: string;
	workspaceId?: string;
	actorId?: string;
	search?: string;
	entityType?: AdminActivityEntityType;
}

export type AdminSystemRole = "USER" | "SYSTEM_ADMIN" | "SUPER_ADMIN";

export interface AdminSessionsOverview {
	activeSessions: number;
	usersWithSessions: number;
	adminSessions: number;
}

export interface AdminSession {
	id: string;
	user: {
		id: string;
		username: string;
		email: string;
		systemRole: AdminSystemRole;
	};
	ipAddress: string | null;
	userAgent: string | null;
	lastActiveAt: string;
	expiresAt: string;
}

export type AdminSessionList = PaginatedResult<AdminSession>;

export interface AdminUserIpHistoryItem {
	ipAddress: string | null;
	userAgent: string | null;
	firstSeenAt: string;
	lastSeenAt: string;
	tokensIssued: number;
	hasOpenSession: boolean;
}

export interface AdminUserIpHistory {
	userId: string;
	since: string;
	items: AdminUserIpHistoryItem[];
}

export interface RevokedAdminSession {
	id: string;
	userId: string;
	revokedAt: string;
}

export interface RevokedAdminUserSessions {
	userId: string;
	revoked: number;
}

export type LoginAttemptResult = "SUCCESS" | "FAILED";

export interface AdminLoginAttempt {
	id: string;
	method: string;
	result: LoginAttemptResult;
	reason: string | null;
	attemptedEmail: string | null;
	ipAddress: string | null;
	userAgent: string | null;
	createdAt: string;
	user: { id: string; username: string; email: string } | null;
}

export type AdminLoginAttemptList = PaginatedResult<AdminLoginAttempt> & {
	since: string;
};

export interface AdminLoginAttemptListParams {
	userId?: string;
	page?: number;
	limit?: number;
	result?: LoginAttemptResult;
	search?: string;
}

export interface AdminSessionListParams {
	page?: number;
	limit?: number;
	search?: string;
	systemRole?: AdminSystemRole;
	userId?: string;
}

export const ADMIN_ACTIONS = [
	"USER_STATUS_CHANGED",
	"USER_ROLE_CHANGED",
	"ADMIN_INVITED",
	"ADMIN_INVITATION_RESENT",
	"BILLING_PLAN_UPDATED",
	"BILLING_PRICE_VERSION_CREATED",
	"TEMPLATE_CATEGORY_CREATED",
	"TEMPLATE_CATEGORY_UPDATED",
	"TEMPLATE_CATEGORY_STATUS_CHANGED",
	"MARKETPLACE_COMMISSION_UPDATED",
	"TEMPLATE_PURCHASE_RECONCILED",
	"PUBLISHED_SITE_DISABLED",
	"PUBLISHED_SITE_RESTORED",
	"SESSION_REVOKED",
	"USER_SESSIONS_REVOKED",
	"JOB_RETRIED",
] as const;

export type AdminActionType = (typeof ADMIN_ACTIONS)[number];

export type AdminActionTargetType =
	| "USER"
	| "BILLING_PLAN"
	| "TEMPLATE_CATEGORY"
	| "MARKETPLACE_COMMISSION"
	| "TEMPLATE_PURCHASE"
	| "PUBLISHED_SITE"
	| "JOB";

export interface AdminActionRecord {
	id: string;
	action: AdminActionType;
	targetType: AdminActionTargetType;
	targetId: string | null;
	targetLabel: string | null;
	changes: Record<string, unknown>;
	ipAddress: string | null;
	userAgent: string | null;
	createdAt: string;
	actor: {
		id: string;
		username: string;
		email: string;
		systemRole: AdminSystemRole;
	} | null;
}

export type AdminActionList = PaginatedResult<AdminActionRecord> & {
	from: string;
	to: string;
};

export interface AdminActionListParams {
	page?: number;
	limit?: number;
	from: string;
	to: string;
	action?: AdminActionType;
	search?: string;
}
