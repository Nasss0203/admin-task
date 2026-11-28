export interface AdminDashboardOverview {
	totalUsers: number;
	activeUsers: number;
	inactiveUsers: number;
	totalWorkspaces: number;
	archivedWorkspaces: number;
	totalTeamspaces: number;
	totalPages: number;
	totalAttachments: number;
	storageBytes: number;
}

export interface AdminDashboardTrendDay {
	date: string;
	newUsers: number;
	newWorkspaces: number;
	newPages: number;
}

export interface AdminDashboardTrend {
	days: number;
	since: string;
	totals: Omit<AdminDashboardTrendDay, "date">;
	byDay: AdminDashboardTrendDay[];
}
