function formatValue(value: unknown): string {
	if (value === null || value === undefined || value === "") {
		return "—";
	}

	if (typeof value === "object") {
		return JSON.stringify(value);
	}

	return String(value);
}

function isTransition(value: unknown): value is { from?: unknown; to?: unknown } {
	return (
		typeof value === "object" &&
		value !== null &&
		!Array.isArray(value) &&
		("from" in value || "to" in value)
	);
}

function describeEntry(label: string, value: unknown): string {
	if (isTransition(value)) {
		return "from" in value
			? `${label}: ${formatValue(value.from)} → ${formatValue(value.to)}`
			: `${label} → ${formatValue(value.to)}`;
	}

	return `${label}: ${formatValue(value)}`;
}

export function describeAdminChanges(changes: Record<string, unknown>): string[] {
	return Object.entries(changes).flatMap(([key, value]) => {
		if (key === "features" && Array.isArray(value)) {
			return value.map((feature: { code?: string } & Record<string, unknown>) =>
				describeEntry(feature.code ?? "feature", feature),
			);
		}

		return [describeEntry(key, value)];
	});
}
