import type { AdminUserSummary } from "../types";

export function isPendingAdminInvitation(user: AdminUserSummary): boolean {
	return user.systemRole !== "USER" && !user.isEmailVerified;
}
