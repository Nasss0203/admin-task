export interface AdminTemplateCategory {
	id: string;
	name: string;
	slug: string;
	description: string | null;
	is_active: boolean;
	sort_order: number;
	created_at: string;
	updated_at: string;
}

export interface TemplateCategoryInput {
	name?: string;
	slug?: string;
	description?: string | null;
	sort_order?: number;
}
