import type { AdminActionTargetType } from "../types";

export const ADMIN_ACTION_TARGET_TYPES = [
	"USER",
	"BILLING_PLAN",
	"TEMPLATE_CATEGORY",
	"MARKETPLACE_COMMISSION",
	"TEMPLATE_PURCHASE",
	"PUBLISHED_SITE",
	"JOB",
] as const satisfies readonly AdminActionTargetType[];

export const LOGIN_FAILURE_REASONS = [
	"USER_NOT_FOUND",
	"WRONG_PASSWORD",
	"ACCOUNT_LOCKED",
	"PASSWORD_NOT_SET",
	"EMAIL_NOT_VERIFIED",
	"GOOGLE_EMAIL_UNVERIFIED",
	"GOOGLE_EMAIL_CONFLICT",
	"GOOGLE_FAILED",
] as const;

export const LOGIN_METHODS = ["PASSWORD", "GOOGLE"] as const;

/** "USER_ROLE_CHANGED" → "User role changed": display for codes without a translation. */
export function humanize(value: string) {
	const words = value.toLowerCase().split("_").join(" ");

	return words.charAt(0).toUpperCase() + words.slice(1);
}
