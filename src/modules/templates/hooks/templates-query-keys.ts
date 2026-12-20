import type { AdminMarketplaceTemplateListParams } from "../types";

export const marketplaceTemplatesQueryKeys = {
	all: ["admin", "templates"] as const,

	overview: () => [...marketplaceTemplatesQueryKeys.all, "overview"] as const,

	list: (params: AdminMarketplaceTemplateListParams) =>
		[...marketplaceTemplatesQueryKeys.all, "list", params] as const,
};

export const templateCategoriesQueryKeys = {
	list: () => ["admin", "template-categories", "list"] as const,
};
