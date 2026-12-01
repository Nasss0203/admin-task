/**
 * Notification types with a translated label; other types show the raw type.
 * A type is also its message path (e.g. "page.access.requested").
 */
export const NOTIFICATION_TYPES = [
	"system.announcement",
	"system.maintenance",
	"account.security",
	"account.password_changed",
	"account.email_verified",
	"workspace.invite",
	"workspace.invite_accepted",
	"workspace.member_joined",
	"workspace.member_removed",
	"workspace.limit_request_approved",
	"workspace.limit_request_rejected",
	"workspace.limit_grant_revoked",
	"teamspace.invitation_received",
	"teamspace.ownership_transferred",
	"page.access.requested",
	"page.access.approved",
	"page.access.rejected",
	"page.edit.requested",
	"page.edit.approved",
	"page.edit.rejected",
	"page.mentioned",
	"comment.mentioned",
	"comment.replied",
] as const;

export const NOTIFICATION_SENDERS = ["USER", "SYSTEM"] as const;

export const SLACK_DELIVERY_STATUSES = ["SENT", "FAILED"] as const;
