export function keepStripePrices<
	Price extends { id: string; provider?: string },
	Plan extends { prices: Price[] },
>(plan: Plan): Plan {
	return {
		...plan,
		prices: plan.prices.filter(
			(price) => (price.provider ?? "STRIPE") === "STRIPE",
		),
	};
}

export function formatProvider(provider: string | null): string {
	return provider === "STRIPE" ? provider : "—";
}

export function formatCurrency(amount: number, currency: string): string {
	return new Intl.NumberFormat("vi-VN", {
		style: "currency",
		currency: currency.toUpperCase(),
		maximumFractionDigits: currency.toUpperCase() === "VND" ? 0 : 2,
	}).format(amount);
}

export function formatNumber(value: number): string {
	return new Intl.NumberFormat("vi-VN").format(value);
}

export function formatDateTime(value: string | null | undefined): string {
	if (!value) {
		return "—";
	}

	const date = new Date(value);

	if (Number.isNaN(date.getTime())) {
		return "—";
	}

	return new Intl.DateTimeFormat("en-GB", {
		dateStyle: "medium",
		timeStyle: "short",
	}).format(date);
}

export function formatDateRange(
	start: string | null,
	end: string | null,
): string {
	if (!start && !end) {
		return "—";
	}

	return `${formatDateTime(start)} – ${formatDateTime(end)}`;
}

export function formatCompactCurrency(amount: number, currency: string): string {
	const symbol =
		new Intl.NumberFormat("vi-VN", {
			style: "currency",
			currency: currency.toUpperCase(),
		})
			.formatToParts(0)
			.find((part) => part.type === "currency")?.value ?? currency;

	const compact = new Intl.NumberFormat("vi-VN", {
		notation: "compact",
		compactDisplay: "long",
		maximumFractionDigits: 2,
	}).format(amount);

	return `${compact} ${symbol}`;
}
