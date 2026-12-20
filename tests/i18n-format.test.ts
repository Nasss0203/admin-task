import assert from "node:assert/strict";
import test from "node:test";

// A timezone west of UTC makes a missing "UTC" option visible in utcDay.
process.env.TZ = "America/Los_Angeles";

const { createFormatters, EMPTY_VALUE } = await import("../src/i18n/format.ts");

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
	// Captured by running the removed billing-formatters at 6a38365 (Node v22.22.2, ICU 78.2).
	for (const [amount, currency, expected] of [
		[99_000, "vnd", "99.000\u00a0\u20ab"],
		[0, "VND", "0\u00a0\u20ab"],
		[12.5, "usd", "12,50\u00a0US$"],
		[1999.999, "USD", "2.000,00\u00a0US$"],
	] as const) {
		assert.equal(vi.currency(amount, currency), expected);
	}
	for (const [value, expected] of [
		[0, "0"],
		[1, "1"],
		[1234.5, "1.234,5"],
		[1_000_000, "1.000.000"],
	] as const) {
		assert.equal(vi.number(value), expected);
	}
	for (const [amount, expected] of [
		[0, "0 \u20ab"],
		[1_500_000, "1,5 triệu \u20ab"],
		[2_345_678_901, "2,35 tỷ \u20ab"],
	] as const) {
		assert.equal(vi.compactCurrency(amount, "VND"), expected);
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
	// The removed formatDateTime("not-a-date") returned "\u2014" at 6a38365.
	assert.equal(EMPTY_VALUE, "\u2014");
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

test("formats percentages that are already 0–100", () => {
	assert.equal(en.percent(99), "99%");
	assert.equal(en.percent(99.04, 1), "99.0%");
	assert.equal(vi.percent(99.04, 1), "99,0%");
	assert.equal(en.percent(0), "0%");
	assert.equal(en.percent(Number.NaN), "0%");
	assert.equal(vi.fixed(12.345, 1), "12,3");
	assert.equal(en.fixed(0, 1), "0.0");
});

test("formats byte sizes on 1024 boundaries", () => {
	assert.equal(en.bytes(0), "0 B");
	assert.equal(en.bytes(-5), "0 B");
	assert.equal(en.bytes(Number.NaN), "0 B");
	assert.equal(en.bytes(1023), "1,023 B");
	assert.equal(vi.bytes(1023), "1.023 B");
	assert.equal(en.bytes(1024), "1 KB");
	assert.equal(en.bytes(1.5 * 1024 ** 3), "1.5 GB");
	assert.equal(vi.bytes(1.5 * 1024 ** 3), "1,5 GB");
	assert.equal(en.bytes(2 * 1024 ** 5), "2,048 TB");
});

test("formats megabytes and switches to GB at 1024 MB", () => {
	assert.equal(en.megabytes(0), "0.0 MB");
	assert.equal(en.megabytes(1023.9), "1,023.9 MB");
	assert.equal(en.megabytes(1024), "1.0 GB");
	assert.equal(vi.megabytes(1536), "1,5 GB");
});

test("formats the long date and the time of day", () => {
	const noon = new Date("2026-11-30T12:00:00Z");
	assert.equal(en.longDate(noon), "Monday, November 30");
	assert.equal(vi.longDate(noon), "Thứ Hai, 30 tháng 11");
	assert.equal(plainSpaces(en.time(Date.parse("2026-11-30T09:05:00Z"))), "09:05 AM");
	assert.equal(vi.time(Date.parse("2026-11-30T21:05:00Z")), "21:05");
	assert.equal(en.time(0), EMPTY_VALUE);
});
