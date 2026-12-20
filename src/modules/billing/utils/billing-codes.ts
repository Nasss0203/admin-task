import type {
	AdminLimitRequestStatus,
	BillingWebhookStatus,
	PaymentOrderStatus,
	PaymentTransactionStatus,
	SubscriptionStatus,
} from "../types";

export type BillingStatus =
	| BillingWebhookStatus
	| PaymentOrderStatus
	| PaymentTransactionStatus
	| SubscriptionStatus;

/** Every status the billing badge knows (subscriptions, orders, transactions, webhooks). */
export const BILLING_STATUSES = [
	"ACTIVE",
	"PAID",
	"SUCCESS",
	"PROCESSED",
	"PENDING",
	"PAST_DUE",
	"EXPIRED",
	"FAILED",
	"CANCELED",
	"IGNORED",
] as const satisfies readonly BillingStatus[];

/** Limit codes with a translated label; other codes keep the raw code. */
export const LIMIT_CODES = [
	"MAX_MEMBERS",
	"MAX_TEAMSPACES",
	"MAX_STORAGE_MB",
	"MAX_FILE_SIZE_MB",
] as const;

export const LIMIT_REQUEST_STATUSES = [
	"PENDING",
	"APPROVED",
	"REJECTED",
	"REVOKED",
] as const satisfies readonly AdminLimitRequestStatus[];

/**
 * Sample reasons stay in English when shown and when sent: the person who
 * asked reads them as written.
 */
export const REVOCATION_REASONS = [
	"Violates our terms of service",
	"The workspace no longer needs a higher limit",
	"Granted by mistake",
];

export const REJECTION_REASONS = [
	"Current usage doesn't need a higher limit",
	"The amount is too high. Please send a smaller request",
	"Please contact us about a custom plan",
];

/** Billing intervals with a translated label; other values keep the raw code. */
export const BILLING_INTERVALS = ["MONTHLY", "YEARLY"] as const;
