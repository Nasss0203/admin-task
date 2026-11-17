import type { PaginatedResult } from "@/shared/types/pagination.types";

export type AdminTemplateStatusFilter = "PUBLISHED" | "DRAFT" | "ALL";

export type AdminTemplateOfferFilter = "FREE" | "PAID" | "ALL";

export interface AdminTemplatesOverview {
	listings: number;
	published: number;
	draft: number;
	paid: number;
	free: number;
	grossSales: number;
	currency: string;
}

export interface AdminMarketplaceTemplate {
	listingId: string;
	template: { id: string; name: string; coverUrl: string | null };
	creator: { id: string; email: string; username: string };
	workspace: { id: string; name: string };
	status: "PUBLISHED" | "DRAFT";
	offerType: "FREE" | "PAID";
	priceAmount: number;
	currency: string;
	categories: Array<{ id: string; name: string }>;
	stats: {
		likes: number;
		reviews: number;
		averageRating: number | null;
		paidPurchases: number;
		grossSales: number;
	};
	publishedAt: string | null;
	updatedAt: string;
}

export type AdminMarketplaceTemplateList =
	PaginatedResult<AdminMarketplaceTemplate>;

export interface AdminMarketplaceTemplateListParams {
	page?: number;
	limit?: number;
	search?: string;
	status?: AdminTemplateStatusFilter;
	offerType?: AdminTemplateOfferFilter;
	categoryId?: string;
}
