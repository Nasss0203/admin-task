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
