import { useQuery } from "@tanstack/react-query";

import { jobsApi } from "../api";

export const jobsQueryKeys = {
	all: ["admin", "jobs"] as const,

	queues: () => [...jobsQueryKeys.all, "queues"] as const,
};

export function useAdminJobQueues() {
	return useQuery({
		queryKey: jobsQueryKeys.queues(),
		queryFn: () => jobsApi.getQueues(),
		staleTime: 10_000,
		retry: false,
	});
}
