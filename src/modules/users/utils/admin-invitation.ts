import type { AdminUserSummary } from "../types";

export const ADMIN_ACCOUNT_DOMAIN =
	import.meta.env.VITE_ADMIN_ACCOUNT_DOMAIN || "admin.taskmanly.app";

export const ADMIN_ACCOUNT_NAME_PATTERN =
	"(?!.*[.]{2})[a-z0-9][a-z0-9.\\-]{1,48}[a-z0-9]";

export function suggestAccountName(email: string): string {
	const localPart = email.trim().split("@")[0];
	if (!localPart) return "";

	const name = localPart
		.toLowerCase()
		.replace(/[^a-z0-9.-]/g, "")
		.replace(/\.{2,}/g, ".")
		.replace(/^[.-]+/, "")
		.slice(0, 50)
		.replace(/[.-]+$/, "");
	return name.length >= 3 ? name : "admin";
}

export function isPendingAdminInvitation(user: AdminUserSummary): boolean {
	return user.systemRole !== "USER" && !user.isEmailVerified;
}
