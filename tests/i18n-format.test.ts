import assert from "node:assert/strict";
import test from "node:test";

// A timezone west of UTC makes a missing "UTC" option visible in utcDay.
process.env.TZ = "America/Los_Angeles";

const { createFormatters, EMPTY_VALUE } = await import("../src/i18n/format.ts");
const billing = await import("../src/modules/billing/utils/billing-formatters.ts");

const NBSP = "\u00a0";

// ICU versions differ in which space they put before AM/PM; compare text, not space kind.
function plainSpaces(value: string): string {
	return value.replace(/[\u00a0\u202f]/g, " ");
}

const en = createFormatters("en", { timeZone: "UTC" });
const vi = createFormatters("vi", { timeZone: "UTC" });

test("formats numbers in en-US and vi-VN", () => {
	assert.equal(en.number(0), "0");
	assert.equal(en.number(1000), "1,000");
	assert.equal(en.number(1234.5), "1,234.5");
	assert.equal(vi.number(1000), "1.000");
	assert.equal(vi.number(1234.5), "1.234,5");
	assert.equal(en.compactNumber(1500), "1.5K");
});

test("formats VND without decimals and other currencies with two", () => {
	assert.equal(en.currency(99000, "vnd"), "₫99,000");
	assert.equal(vi.currency(99000, "VND"), `99.000${NBSP}₫`);
	assert.equal(vi.currency(99000.6, "VND"), `99.001${NBSP}₫`);
	assert.equal(en.currency(12.5, "usd"), "$12.50");
	assert.equal(vi.currency(12.5, "USD"), `12,50${NBSP}US$`);
	assert.equal(en.currency(0, "VND"), "₫0");
});

test("vi output matches the old billing formatters", () => {
	for (const [amount, currency] of [
		[99000, "vnd"],
		[0, "VND"],
		[12.5, "usd"],
		[1999.999, "USD"],
	] as const) {
		assert.equal(vi.currency(amount, currency), billing.formatCurrency(amount, currency));
	}
	for (const value of [0, 1, 1234.5, 1_000_000]) {
		assert.equal(vi.number(value), billing.formatNumber(value));
	}
	for (const amount of [0, 1_500_000, 2_345_678_901]) {
		assert.equal(vi.compactCurrency(amount, "VND"), billing.formatCompactCurrency(amount, "VND"));
	}
});

test("returns the empty value for null, empty and invalid dates", () => {
	for (const formatter of [en, vi]) {
		assert.equal(formatter.dateTime(null), EMPTY_VALUE);
		assert.equal(formatter.dateTime(undefined), EMPTY_VALUE);
		assert.equal(formatter.dateTime(""), EMPTY_VALUE);
		assert.equal(formatter.dateTime("not-a-date"), EMPTY_VALUE);
		assert.equal(formatter.dateRange(null, null), EMPTY_VALUE);
		assert.equal(formatter.utcDay("bad"), EMPTY_VALUE);
	}
	assert.equal(billing.formatDateTime("not-a-date"), EMPTY_VALUE);
});

test("formats date and time in the given timezone", () => {
	assert.equal(plainSpaces(en.dateTime("2026-11-30T23:59:00Z")), "Nov 30, 2026, 11:59 PM");
	assert.equal(plainSpaces(vi.dateTime("2026-11-30T23:59:00Z")), "23:59 30 thg 11, 2026");
	assert.equal(
		plainSpaces(en.dateRange("2026-01-01T00:00:00Z", null)),
		`Jan 1, 2026, 12:00 AM – ${EMPTY_VALUE}`,
	);
});

test("chart days stay on the UTC date near midnight", () => {
	const local = createFormatters("en");
	assert.equal(local.utcDay("2026-11-30"), "Nov 30");
	assert.equal(local.utcDay("2026-01-01"), "Jan 1");
	assert.equal(createFormatters("vi").utcDay("2026-11-30"), "30 thg 11");
});
