const CAPABILITY_LABELS: Record<string, string> = {
	GENERATE_PAGE_COMPOSITION: "Generate page",
	GENERATE_PAGE_MODIFICATION_PLAN: "Edit page",
	"writing.improve": "Improve writing",
};

const STATUS_LABELS: Record<string, string> = {
	PROCESSING: "Processing",
	COMPLETED: "Completed",
	APPLIED: "Applied",
	DISCARDED: "Discarded",
	FAILED: "Failed",
};

const ASK_STATUS_LABELS: Record<string, string> = {
	GENERATION_CREATED: "Draft created",
	NEEDS_CLARIFICATION: "Needed clarification",
	ERROR: "Error",
};

export function describeCapability(capability: string): string {
	return CAPABILITY_LABELS[capability] ?? capability;
}

export function describeGenerationStatus(status: string): string {
	return STATUS_LABELS[status] ?? status;
}

export function describeAskStatus(status: string): string {
	return ASK_STATUS_LABELS[status] ?? status;
}

export function generationBadgeStatus(
	status: string,
): "active" | "failed" | "pending" | "suspended" {
	if (status === "FAILED") return "failed";
	if (status === "PROCESSING") return "pending";
	if (status === "DISCARDED") return "suspended";
	return "active";
}
