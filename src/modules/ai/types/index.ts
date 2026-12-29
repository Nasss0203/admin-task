export const AI_PERIOD_DAYS = [7, 30, 90] as const;

export type AiPeriodDays = (typeof AI_PERIOD_DAYS)[number];

export const AI_GENERATION_STATUSES = [
	"PROCESSING",
	"COMPLETED",
	"APPLIED",
	"DISCARDED",
	"FAILED",
] as const;

export type AiGenerationStatus = (typeof AI_GENERATION_STATUSES)[number];

export interface AiStatusCount {
	status: string;
	count: number;
}

export interface AdminAiOverview {
	days: AiPeriodDays;
	since: string;
	generations: {
		total: number;
		failed: number;
		processing: number;
		succeeded: number;
		successRate: number | null;
		byStatus: AiStatusCount[];
	};
	tokens: { prompt: number; completion: number; total: number };
	cost: {
		tracked: boolean;
		totals: Array<{ currency: string | null; amount: number }>;
	};
	byDay: Array<{
		date: string;
		total: number;
		failed: number;
		promptTokens: number;
		completionTokens: number;
	}>;
	byCapability: Array<{ capability: string; total: number; failed: number }>;
	byModel: Array<{
		provider: string;
		model: string;
		requests: number;
		totalTokens: number;
	}>;
	topWorkspaces: Array<{
		workspaceId: string | null;
		name: string | null;
		generations: number;
		totalTokens: number;
	}>;
	topErrors: Array<{ errorCode: string; count: number }>;
	askEvents: AiStatusCount[];
}

export interface AdminAiGeneration {
	id: string;
	capability: string;
	status: string;
	provider: string | null;
	model: string | null;
	workspace: { id: string; name: string | null } | null;
	user: { id: string; username: string | null; email: string | null };
	totalTokens: number;
	errorCode: string | null;
	errorMessage: string | null;
	createdAt: string;
	appliedAt: string | null;
}

export interface AdminAiGenerationList {
	items: AdminAiGeneration[];
	total: number;
	page: number;
	limit: number;
	totalPages: number;
	since: string;
}

export interface AdminAiGenerationListParams {
	days: AiPeriodDays;
	page: number;
	limit: number;
	status?: AiGenerationStatus;
	capability?: string;
}
