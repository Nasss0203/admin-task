import assert from "node:assert/strict";
import test from "node:test";

import {
	formatProvider,
	keepStripePrices,
} from "../src/modules/billing/utils/billing-formatters.ts";

test("keeps only Stripe prices and the rest of the plan", () => {
	const plan = {
		id: "plus",
		prices: [
			{ id: "old", provider: "SEPAY" },
			{ id: "current", provider: "STRIPE" },
		],
	};

	assert.deepEqual(keepStripePrices(plan), {
		id: "plus",
		prices: [{ id: "current", provider: "STRIPE" }],
	});
	assert.equal(plan.prices.length, 2);
});

test("keeps prices that are not tied to a payment provider", () => {
	const plan = { prices: [{ id: "month" }, { id: "year" }] };

	assert.deepEqual(keepStripePrices(plan), plan);
});

test("returns no prices when none are Stripe", () => {
	assert.deepEqual(
		keepStripePrices({ prices: [{ id: "old", provider: "SEPAY" }] }).prices,
		[],
	);
});

test("shows only the Stripe provider name", () => {
	assert.equal(formatProvider("STRIPE"), "STRIPE");
	assert.equal(formatProvider("SEPAY"), "—");
	assert.equal(formatProvider(null), "—");
});
