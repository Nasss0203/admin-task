import { apiClient } from "@/shared/api";

import type { AdminTemplateCategory, TemplateCategoryInput } from "../types";

const BASE_PATH = "/admin/template-categories";

export const templateCategoriesApi = {
	list(): Promise<AdminTemplateCategory[]> {
		return apiClient.get<AdminTemplateCategory[]>(BASE_PATH);
	},

	create(input: TemplateCategoryInput): Promise<AdminTemplateCategory> {
		return apiClient.post<AdminTemplateCategory, TemplateCategoryInput>(
			BASE_PATH,
			input,
		);
	},

	update(
		categoryId: string,
		input: TemplateCategoryInput,
	): Promise<AdminTemplateCategory> {
		return apiClient.patch<AdminTemplateCategory, TemplateCategoryInput>(
			`${BASE_PATH}/${categoryId}`,
			input,
		);
	},

	changeStatus(
		categoryId: string,
		isActive: boolean,
	): Promise<AdminTemplateCategory> {
		return apiClient.patch<AdminTemplateCategory, { is_active: boolean }>(
			`${BASE_PATH}/${categoryId}/status`,
			{ is_active: isActive },
		);
	},
};
