import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";

import { adminActionsQueryKeys } from "@/modules/security/hooks";

import { jobsApi } from "../api";

export const FAILED_JOBS_PAGE_SIZE = 20;

export const jobsQueryKeys = {
	all: ["admin", "jobs"] as const,

	queues: () => [...jobsQueryKeys.all, "queues"] as const,

	failed: (queue: string, page: number) =>
		[...jobsQueryKeys.all, "failed", queue, page] as const,
};

export function useAdminJobQueues() {
	return useQuery({
		queryKey: jobsQueryKeys.queues(),
		queryFn: () => jobsApi.getQueues(),
		staleTime: 10_000,
		retry: false,
		refetchInterval: 30_000,
	});
}

export function useAdminFailedJobs(queue: string | null, page: number) {
	return useQuery({
		queryKey: jobsQueryKeys.failed(queue ?? "", page),
		queryFn: () => jobsApi.getFailedJobs(queue ?? "", page, FAILED_JOBS_PAGE_SIZE),
		enabled: queue !== null,
		placeholderData: keepPreviousData,
		retry: false,
		refetchInterval: 30_000,
	});
}

export function useRetryAdminFailedJob() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ queue, jobId }: { queue: string; jobId: string }) =>
			jobsApi.retryFailedJob(queue, jobId),
		onSuccess: () =>
			Promise.all([
				queryClient.invalidateQueries({ queryKey: jobsQueryKeys.all }),
				queryClient.invalidateQueries({ queryKey: adminActionsQueryKeys.all }),
			]),
	});
}
