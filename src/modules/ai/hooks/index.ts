import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { aiOperationsApi } from "../api";
import type { AdminAiGenerationListParams, AiPeriodDays } from "../types";

export const aiOperationsQueryKeys = {
	all: ["admin", "ai"] as const,

	overview: (days: AiPeriodDays) =>
		[...aiOperationsQueryKeys.all, "overview", days] as const,

	generations: (params: AdminAiGenerationListParams) =>
		[...aiOperationsQueryKeys.all, "generations", params] as const,
};

export function useAdminAiOverview(days: AiPeriodDays) {
	return useQuery({
		queryKey: aiOperationsQueryKeys.overview(days),
		queryFn: () => aiOperationsApi.getOverview(days),
		placeholderData: keepPreviousData,
		staleTime: 30_000,
	});
}

export function useAdminAiGenerations(params: AdminAiGenerationListParams) {
	return useQuery({
		queryKey: aiOperationsQueryKeys.generations(params),
		queryFn: () => aiOperationsApi.getGenerations(params),
		placeholderData: keepPreviousData,
		staleTime: 30_000,
	});
}
