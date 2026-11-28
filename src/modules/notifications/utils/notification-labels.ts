const NOTIFICATION_TYPE_LABELS: Record<string, string> = {
	"system.announcement": "System announcement",
	"system.maintenance": "System maintenance",
	"account.security": "Account security",
	"account.password_changed": "Password changed",
	"account.email_verified": "Email verified",
	"workspace.invite": "Workspace invite",
	"workspace.invite_accepted": "Workspace invite accepted",
	"workspace.member_joined": "Member joined workspace",
	"workspace.member_removed": "Member removed from workspace",
	"workspace.limit_request_approved": "Limit request approved",
	"workspace.limit_request_rejected": "Limit request rejected",
	"workspace.limit_grant_revoked": "Approved limit revoked",
	"teamspace.invitation_received": "Teamspace invitation",
	"teamspace.ownership_transferred": "Teamspace ownership transferred",
	"page.access.requested": "Page access requested",
	"page.access.approved": "Page access approved",
	"page.access.rejected": "Page access rejected",
	"page.edit.requested": "Page edit requested",
	"page.edit.approved": "Page edit approved",
	"page.edit.rejected": "Page edit rejected",
	"page.mentioned": "Mentioned in a page",
	"comment.mentioned": "Mentioned in a comment",
	"comment.replied": "Reply to a comment",
};

export function describeNotificationType(type: string): string {
	return NOTIFICATION_TYPE_LABELS[type] ?? type;
}
