import { apiClient } from "@/shared/api";

import type {
	AdminAiGenerationList,
	AdminAiGenerationListParams,
	AdminAiOverview,
	AiPeriodDays,
} from "../types";

export const aiOperationsApi = {
	getOverview(days: AiPeriodDays): Promise<AdminAiOverview> {
		return apiClient.get<AdminAiOverview>("/admin/ai/overview", {
			params: { days },
		});
	},

	getGenerations(
		params: AdminAiGenerationListParams,
	): Promise<AdminAiGenerationList> {
		return apiClient.get<AdminAiGenerationList>("/admin/ai/generations", {
			params,
		});
	},
};
