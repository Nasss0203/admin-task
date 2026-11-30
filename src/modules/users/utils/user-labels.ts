import type { SystemRole } from "../types";

export const SYSTEM_ROLES = [
	"USER",
	"SYSTEM_ADMIN",
	"SUPER_ADMIN",
] as const satisfies readonly SystemRole[];

// Still used by the security module until it is translated (I18N-3).
export const ROLE_LABELS: Record<SystemRole, string> = {
	USER: "User",
	SYSTEM_ADMIN: "System admin",
	SUPER_ADMIN: "Super admin",
};
