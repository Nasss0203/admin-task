import assert from "node:assert/strict";
import test from "node:test";

import {
	calculateYearlyAmount,
	formatDiscount,
	getPlanPricing,
	parseDiscountBps,
	parseMonthlyAmount,
} from "../src/modules/billing/utils/plan-pricing.ts";

test("calculates the same yearly prices as the server", () => {
	for (const [monthly, bps, yearly] of [
		[99000, 0, 1188000],
		[99000, 1667, 990000],
		[249000, 1667, 2490000],
		[120000, 2000, 1152000],
		[99000, 9000, 119000],
		[1000, 8750, 2000],
		[1000, 8751, 1000],
		[1000, 9000, 1000],
		[1000000000, 0, 12000000000],
		[1000000000, 3333, 8000400000],
	]) {
		assert.equal(calculateYearlyAmount(monthly, bps), yearly);
	}
});

test("reads only valid monthly prices", () => {
	assert.equal(parseMonthlyAmount("1000"), 1000);
	assert.equal(parseMonthlyAmount(" 120000 "), 120000);
	assert.equal(parseMonthlyAmount("1000000000"), 1000000000);

	for (const text of ["", "0", "-1000", "500", "99500", "1000.5", "1e6", "120,000", "1000001000"]) {
		assert.equal(parseMonthlyAmount(text), null, text);
	}
});

test("reads only discounts from 0% to 90% with up to 2 decimals", () => {
	assert.equal(parseDiscountBps("16,67"), 1667);
	assert.equal(parseDiscountBps(" 16.7 "), 1670);

	for (const text of ["", "-1", "90.01", "91", "100", "16.667", "16.", ".5", "1e1", "abc"]) {
		assert.equal(parseDiscountBps(text), null, text);
	}
});

test("shows and reads back every discount without rounding errors", () => {
	assert.equal(formatDiscount(1667), "16.67");
	assert.equal(formatDiscount(2000), "20");

	for (let bps = 0; bps <= 9000; bps++) {
		assert.equal(parseDiscountBps(formatDiscount(bps)), bps);
	}
});

const price = (
	billingInterval: "MONTHLY" | "YEARLY",
	{ currency = "VND", isActive = true } = {},
) => ({
	id: `${billingInterval}-${currency}`,
	billingInterval,
	currency,
	amount: 99000,
	isActive,
	createdAt: "",
	updatedAt: "",
});
const monthly = price("MONTHLY");
const yearly = price("YEARLY");
const plan = { code: "PLUS", yearlyDiscountBps: 0, prices: [yearly, monthly] };

test("allows editing with one monthly and one yearly VND price", () => {
	const expected = { monthly, yearly, yearlyDiscountBps: 0 };

	assert.deepEqual(getPlanPricing(plan), expected);
	assert.deepEqual(
		getPlanPricing({
			...plan,
			prices: [
				price("MONTHLY", { currency: "USD" }),
				price("MONTHLY", { isActive: false }),
				...plan.prices,
			],
		}),
		expected,
	);
});

test("locks editing for the Free plan, old servers and incomplete prices", () => {
	for (const [change, reason] of [
		[{ code: "FREE" }, "FREE_PLAN"],
		[{ yearlyDiscountBps: undefined }, "SERVER_OUTDATED"],
		[{ prices: [monthly] }, "PRICES_INCOMPLETE"],
		[{ prices: [yearly] }, "PRICES_INCOMPLETE"],
		[{ prices: [] }, "PRICES_INCOMPLETE"],
		[{ prices: [monthly, yearly, monthly] }, "PRICES_INCOMPLETE"],
	] as const) {
		const result = getPlanPricing({ ...plan, ...change, prices: [...("prices" in change ? change.prices : plan.prices)] });

		assert.equal(result.monthly, undefined);
		assert.equal(result.lockedReason, reason);
	}
});
