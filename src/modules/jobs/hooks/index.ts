import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";

import { adminActionsQueryKeys } from "@/modules/security/hooks";

import { jobsApi } from "../api";
import { jobsQueryKeys } from "./jobs-query-keys";

export { jobsQueryKeys } from "./jobs-query-keys";

export const FAILED_JOBS_PAGE_SIZE = 20;

export function useAdminJobQueues() {
	return useQuery({
		queryKey: jobsQueryKeys.queues(),
		queryFn: () => jobsApi.getQueues(),
		staleTime: 10_000,
		retry: false,
		refetchInterval: 120_000,
	});
}

export function useAdminFailedJobs(queue: string | null, page: number) {
	return useQuery({
		queryKey: jobsQueryKeys.failed(queue ?? "", page),
		queryFn: () => jobsApi.getFailedJobs(queue ?? "", page, FAILED_JOBS_PAGE_SIZE),
		enabled: queue !== null,
		placeholderData: keepPreviousData,
		retry: false,
		refetchInterval: 120_000,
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
