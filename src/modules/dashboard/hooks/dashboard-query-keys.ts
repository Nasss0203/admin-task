export const dashboardQueryKeys = {
	all: ["admin", "dashboard"] as const,

	overview: () => [...dashboardQueryKeys.all, "overview"] as const,

	trends: (days: number) => [...dashboardQueryKeys.all, "trends", days] as const,
};
