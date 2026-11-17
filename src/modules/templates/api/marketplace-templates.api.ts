import { apiClient } from "@/shared/api";

import type {
	AdminMarketplaceTemplateList,
	AdminMarketplaceTemplateListParams,
	AdminTemplatesOverview,
} from "../types";

export const marketplaceTemplatesApi = {
	getOverview(): Promise<AdminTemplatesOverview> {
		return apiClient.get<AdminTemplatesOverview>("/admin/templates/overview");
	},

	getTemplates(
		params: AdminMarketplaceTemplateListParams,
	): Promise<AdminMarketplaceTemplateList> {
		return apiClient.get<AdminMarketplaceTemplateList>("/admin/templates", {
			params,
		});
	},
};
