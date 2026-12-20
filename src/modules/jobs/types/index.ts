export interface AdminQueueJobCounts {
	waiting: number;
	active: number;
	delayed: number;
	prioritized: number;
	waitingChildren: number;
	completed: number;
	failed: number;
}

export interface AdminQueueFailedJob {
	id: string | null;
	name: string;
	attemptsMade: number;
	failedAt: string | null;
	failedReason: string | null;
}

export interface AdminQueueSnapshot {
	name: string;
	paused: boolean;
	schedulers: number;
	counts: AdminQueueJobCounts;
	recentFailures: AdminQueueFailedJob[];
}

export interface AdminFailedJobList {
	queue: string;
	items: AdminQueueFailedJob[];
	total: number;
	page: number;
	limit: number;
	totalPages: number;
}

export interface AdminRetriedJob {
	queue: string;
	jobId: string;
	jobName: string;
	retriedAt: string;
}

export interface AdminJobQueues {
	checkedAt: string;
	queues: AdminQueueSnapshot[];
}
