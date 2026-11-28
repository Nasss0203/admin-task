export const SYSTEM_ROLES = {
	USER: "USER",
	SYSTEM_ADMIN: "SYSTEM_ADMIN",
	SUPER_ADMIN: "SUPER_ADMIN",
} as const;

export type SystemRole = (typeof SYSTEM_ROLES)[keyof typeof SYSTEM_ROLES];

export const ADMIN_PERMISSIONS = {
	ACCESS_READ: "admin.access.read",
	USERS_READ: "admin.users.read",
	USERS_STATUS_UPDATE: "admin.users.status.update",
	USERS_ROLE_UPDATE: "admin.users.role.update",
	WORKSPACES_READ: "admin.workspaces.read",
	DASHBOARD_READ: "admin.dashboard.read",
	BILLING_READ: "admin.billing.read",
	BILLING_UPDATE: "admin.billing.update",
	TEMPLATES_READ: "admin.templates.read",
	SITES_READ: "admin.sites.read",
	SITES_MODERATE: "admin.sites.moderate",
	AUDIT_READ: "admin.audit.read",
	AI_READ: "admin.ai.read",
	NOTIFICATIONS_READ: "admin.notifications.read",
	JOBS_READ: "admin.jobs.read",
	JOBS_RETRY: "admin.jobs.retry",
	SESSIONS_REVOKE: "admin.sessions.revoke",
	TEMPLATE_CATEGORIES_CREATE: "admin.template-categories.create",
	TEMPLATE_CATEGORIES_READ: "admin.template-categories.read",
	TEMPLATE_CATEGORIES_UPDATE: "admin.template-categories.update",
} as const;

export type AdminPermission =
	(typeof ADMIN_PERMISSIONS)[keyof typeof ADMIN_PERMISSIONS];
