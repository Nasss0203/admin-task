export const NOTIFICATION_PERIOD_DAYS = [7, 30, 90] as const;

export type NotificationPeriodDays = (typeof NOTIFICATION_PERIOD_DAYS)[number];

export interface AdminNotificationOverview {
	days: NotificationPeriodDays;
	since: string;
	notifications: {
		total: number;
		read: number;
		unread: number;
		archived: number;
		readRate: number | null;
		receivers: number;
	};
	byDay: Array<{ date: string; total: number; read: number }>;
	byType: Array<{ type: string; total: number; read: number }>;
	bySender: Array<{ senderType: string; total: number }>;
	topWorkspaces: Array<{
		workspaceId: string | null;
		name: string | null;
		total: number;
	}>;
	slack: {
		total: number;
		failed: number;
		byStatus: Array<{ status: string; count: number }>;
		recentFailures: Array<{
			notificationType: string;
			error: string | null;
			attempts: number;
			createdAt: string;
		}>;
	};
	email: { tracked: false };
}
