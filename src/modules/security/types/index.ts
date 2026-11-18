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

export interface AdminSessionListParams {
	page?: number;
	limit?: number;
	search?: string;
	systemRole?: AdminSystemRole;
}
