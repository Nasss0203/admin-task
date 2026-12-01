/**
 * AI features with a translated label; other features show the raw code.
 * A code is also its message path (e.g. "writing.improve").
 */
export const AI_CAPABILITIES = [
	"GENERATE_PAGE_COMPOSITION",
	"GENERATE_PAGE_MODIFICATION_PLAN",
	"writing.improve",
] as const;

/** Ask AI outcomes with a translated label; other outcomes show the raw code. */
export const ASK_STATUSES = [
	"GENERATION_CREATED",
	"NEEDS_CLARIFICATION",
	"ERROR",
] as const;

export function generationBadgeStatus(
	status: string,
): "active" | "failed" | "pending" | "suspended" {
	if (status === "FAILED") return "failed";
	if (status === "PROCESSING") return "pending";
	if (status === "DISCARDED") return "suspended";
	return "active";
}
