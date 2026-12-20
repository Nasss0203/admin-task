import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { templateCategoriesApi } from "../api";
import type { TemplateCategoryInput } from "../types";

import { templateCategoriesQueryKeys } from "./templates-query-keys";

export { templateCategoriesQueryKeys } from "./templates-query-keys";

export function useAdminTemplateCategories(enabled = true) {
	return useQuery({
		queryKey: templateCategoriesQueryKeys.list(),
		queryFn: () => templateCategoriesApi.list(),
		enabled,
		staleTime: 30_000,
	});
}

function useRefreshCategories() {
	const queryClient = useQueryClient();

	return () =>
		queryClient.invalidateQueries({
			queryKey: templateCategoriesQueryKeys.list(),
		});
}

export function useSaveTemplateCategory() {
	const refresh = useRefreshCategories();

	return useMutation({
		mutationFn: ({
			categoryId,
			input,
		}: {
			categoryId?: string;
			input: TemplateCategoryInput;
		}) =>
			categoryId
				? templateCategoriesApi.update(categoryId, input)
				: templateCategoriesApi.create(input),
		onSuccess: refresh,
	});
}

export function useChangeTemplateCategoryStatus() {
	const refresh = useRefreshCategories();

	return useMutation({
		mutationFn: ({
			categoryId,
			isActive,
		}: {
			categoryId: string;
			isActive: boolean;
		}) => templateCategoriesApi.changeStatus(categoryId, isActive),
		onSuccess: refresh,
	});
}
