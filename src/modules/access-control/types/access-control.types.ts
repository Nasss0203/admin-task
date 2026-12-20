import type { AdminPermission, SystemRole } from "@/shared/permissions";

export interface AdminAccessRole {
	systemRole: SystemRole;
	permissions: AdminPermission[];
}
