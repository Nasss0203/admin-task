import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { marketplaceTemplatesApi } from "../api";
import type { AdminMarketplaceTemplateListParams } from "../types";

export const marketplaceTemplatesQueryKeys = {
	all: ["admin", "templates"] as const,

	overview: () => [...marketplaceTemplatesQueryKeys.all, "overview"] as const,

	list: (params: AdminMarketplaceTemplateListParams) =>
		[...marketplaceTemplatesQueryKeys.all, "list", params] as const,
};

export function useAdminTemplatesOverview() {
	return useQuery({
		queryKey: marketplaceTemplatesQueryKeys.overview(),
		queryFn: () => marketplaceTemplatesApi.getOverview(),
		staleTime: 30_000,
	});
}

export function useAdminMarketplaceTemplates(
	params: AdminMarketplaceTemplateListParams,
) {
	return useQuery({
		queryKey: marketplaceTemplatesQueryKeys.list(params),
		queryFn: () => marketplaceTemplatesApi.getTemplates(params),
		placeholderData: keepPreviousData,
		staleTime: 30_000,
	});
}
