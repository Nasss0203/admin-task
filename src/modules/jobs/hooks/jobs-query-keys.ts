export const jobsQueryKeys = {
	all: ["admin", "jobs"] as const,

	queues: () => [...jobsQueryKeys.all, "queues"] as const,

	failed: (queue: string, page: number) =>
		[...jobsQueryKeys.all, "failed", queue, page] as const,
};
