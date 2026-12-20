import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { marketplaceTemplatesApi } from "../api";
import type { AdminMarketplaceTemplateListParams } from "../types";

import { marketplaceTemplatesQueryKeys } from "./templates-query-keys";

export { marketplaceTemplatesQueryKeys } from "./templates-query-keys";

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
