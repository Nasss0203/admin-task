import { apiClient } from "@/shared/api";

import type {
	AdminFailedJobList,
	AdminJobQueues,
	AdminRetriedJob,
} from "../types";

export const jobsApi = {
	getQueues(): Promise<AdminJobQueues> {
		return apiClient.get<AdminJobQueues>("/admin/jobs/queues");
	},

	getFailedJobs(
		queue: string,
		page: number,
		limit: number,
	): Promise<AdminFailedJobList> {
		return apiClient.get<AdminFailedJobList>(
			`/admin/jobs/queues/${encodeURIComponent(queue)}/failed?page=${page}&limit=${limit}`,
		);
	},

	retryFailedJob(queue: string, jobId: string): Promise<AdminRetriedJob> {
		return apiClient.post<AdminRetriedJob>(
			`/admin/jobs/queues/${encodeURIComponent(queue)}/failed/${encodeURIComponent(jobId)}/retry`,
		);
	},
};
