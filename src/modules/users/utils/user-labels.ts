import type { SystemRole } from "../types";

export const SYSTEM_ROLES = [
	"USER",
	"SYSTEM_ADMIN",
	"SUPER_ADMIN",
] as const satisfies readonly SystemRole[];
