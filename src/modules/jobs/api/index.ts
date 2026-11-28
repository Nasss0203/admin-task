import { apiClient } from "@/shared/api";

import type { AdminJobQueues } from "../types";

export const jobsApi = {
	getQueues(): Promise<AdminJobQueues> {
		return apiClient.get<AdminJobQueues>("/admin/jobs/queues");
	},
};
