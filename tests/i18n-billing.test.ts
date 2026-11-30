import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { createTranslator } from "use-intl/core";

import { createFormatters } from "../src/i18n/format.ts";
import { codeLabel } from "../src/i18n/code-label.ts";
import {
	BILLING_INTERVALS,
	BILLING_STATUSES,
	LIMIT_CODES,
	LIMIT_REQUEST_STATUSES,
	REJECTION_REASONS,
	REVOCATION_REASONS,
} from "../src/modules/billing/utils/billing-codes.ts";
import { MAX_MONTHLY_AMOUNT, PRICE_STEP } from "../src/modules/billing/utils/plan-pricing.ts";

type Messages = { [key: string]: string | Messages };

function readMessages(locale: string): Messages {
	const url = new URL(`../messages/${locale}.json`, import.meta.url);
	return JSON.parse(fs.readFileSync(url, "utf8")) as Messages;
}

const messages = { en: readMessages("en"), vi: readMessages("vi") };

function translator(locale: "en" | "vi") {
	const errors: string[] = [];
	const t = createTranslator({
		locale,
		messages: messages[locale],
		onError: (error) => errors.push(error.code),
	}) as unknown as (key: string, values?: Record<string, unknown>) => string;
	return { t, errors };
}

function leafKeys(tree: Messages, prefix = ""): string[] {
	return Object.entries(tree).flatMap(([key, value]) =>
		typeof value === "string" ? [prefix + key] : leafKeys(value, `${prefix}${key}.`),
	);
}

const COUNTS = [0, 1, 2, 1000];

const COUNT_KEYS: Record<string, { name: string; en: string[]; vi: string[] }> = {
	"billing.limitRequests.amounts.MAX_MEMBERS": {
		name: "amount",
		en: ["0 members", "1 member", "2 members", "1,000 members"],
		vi: ["0 thành viên", "1 thành viên", "2 thành viên", "1.000 thành viên"],
	},
	"billing.limitRequests.amounts.MAX_TEAMSPACES": {
		name: "amount",
		en: ["0 teamspaces", "1 teamspace", "2 teamspaces", "1,000 teamspaces"],
		vi: ["0 teamspace", "1 teamspace", "2 teamspace", "1.000 teamspace"],
	},
	"billing.limitRequests.amounts.MAX_STORAGE_MB": {
		name: "amount",
		en: ["0 MB of storage", "1 MB of storage", "2 MB of storage", "1,000 MB of storage"],
		vi: ["0 MB dung lượng", "1 MB dung lượng", "2 MB dung lượng", "1.000 MB dung lượng"],
	},
	"billing.limitRequests.pendingCount": {
		name: "count",
		en: ["0 pending requests", "1 pending request", "2 pending requests", "1,000 pending requests"],
		vi: ["0 yêu cầu đang chờ", "1 yêu cầu đang chờ", "2 yêu cầu đang chờ", "1.000 yêu cầu đang chờ"],
	},
	"billing.plans.activePrices": {
		name: "count",
		en: ["0 active prices", "1 active price", "2 active prices", "1,000 active prices"],
		vi: ["0 giá đang dùng", "1 giá đang dùng", "2 giá đang dùng", "1.000 giá đang dùng"],
	},
	"billing.overview.failedWebhooks": {
		name: "count",
		en: [
			"0 failed webhook events",
			"1 failed webhook event",
			"2 failed webhook events",
			"1,000 failed webhook events",
		],
		vi: ["0 sự kiện webhook lỗi", "1 sự kiện webhook lỗi", "2 sự kiện webhook lỗi", "1.000 sự kiện webhook lỗi"],
	},
};

test("billing keys exist in both locales with the same shape", () => {
	const billingEn = leafKeys(messages.en.billing as Messages).sort();
	const billingVi = leafKeys(messages.vi.billing as Messages).sort();
	assert.ok(billingEn.length > 250, `${billingEn.length} keys`);
	assert.deepEqual(billingVi, billingEn);
});

test("billing counted phrases handle 0, 1, 2 and 1,000 in both locales", () => {
	for (const locale of ["en", "vi"] as const) {
		const { t, errors } = translator(locale);
		for (const [key, expected] of Object.entries(COUNT_KEYS)) {
			assert.deepEqual(
				COUNTS.map((count) => t(key, { [expected.name]: count })),
				expected[locale],
				`${locale}.${key}`,
			);
		}
		assert.deepEqual(errors, []);
	}
});

test("trend summaries count orders and days in both locales", () => {
	const en = translator("en").t;
	const vi = translator("vi").t;

	for (const [paid, days, enText, viText] of [
		[1, 1, "₫5 from 1 paid order · 0 failed or expired in the last 1 day", "5 ₫ từ 1 đơn đã thanh toán · 0 đơn thất bại hoặc hết hạn trong 1 ngày qua"],
		[1000, 30, "₫5 from 1,000 paid orders · 0 failed or expired in the last 30 days", "5 ₫ từ 1.000 đơn đã thanh toán · 0 đơn thất bại hoặc hết hạn trong 30 ngày qua"],
	] as const) {
		const values = { paid, failed: 0, days };
		assert.equal(en("billing.revenueTrend.summary", { ...values, revenue: "₫5" }), enText);
		assert.equal(vi("billing.revenueTrend.summary", { ...values, revenue: "5 ₫" }), viText);
	}

	assert.equal(
		en("billing.salesTrend.summary", { sales: "₫9", orders: 2, commission: "₫1", days: 7 }),
		"₫9 from 2 paid orders · ₫1 commission in the last 7 days",
	);
	assert.equal(
		vi("billing.salesTrend.summary", { sales: "9 ₫", orders: 2, commission: "1 ₫", days: 7 }),
		"9 ₫ từ 2 đơn đã thanh toán · hoa hồng 1 ₫ trong 7 ngày qua",
	);
});

test("every billing code has a message in both locales", () => {
	const groups: Array<[string, readonly string[]]> = [
		["billing.status", BILLING_STATUSES],
		["billing.statusFilter", ["PENDING", "PAID", "FAILED", "EXPIRED", "CANCELED", "PROCESSED", "IGNORED", "ACTIVE", "PAST_DUE"]],
		["billing.intervalCode", BILLING_INTERVALS],
		["billing.plans.interval", BILLING_INTERVALS],
		["billing.plans.noPrice", BILLING_INTERVALS],
		["billing.limitRequests.limits", LIMIT_CODES],
		["billing.limitRequests.units", LIMIT_CODES],
		["billing.limitRequests.amounts", LIMIT_CODES],
		["billing.limitRequests.status", LIMIT_REQUEST_STATUSES],
		["billing.limitRequests.empty", LIMIT_REQUEST_STATUSES],
		["billing.pricing.locked", ["FREE_PLAN", "SERVER_OUTDATED", "PRICES_INCOMPLETE"]],
		["billing.reconcile.filter", ["RECONCILIATION_REQUIRED", "REFUNDED"]],
		["billing.reconcile.empty", ["RECONCILIATION_REQUIRED", "REFUNDED"]],
	];
	for (const locale of ["en", "vi"] as const) {
		const { t, errors } = translator(locale);
		for (const [namespace, codes] of groups) {
			for (const code of codes) t(`${namespace}.${code}`, { amount: 1 });
		}
		assert.deepEqual(errors, [], locale);
	}
});

test("English status badge keeps the old upper-case display", () => {
	const { t } = translator("en");
	for (const status of BILLING_STATUSES) {
		assert.equal(t(`billing.status.${status}`), status.replaceAll("_", " "), status);
	}
});

test("known billing codes are translated and unknown codes keep the old display", () => {
	const { t: vi, errors } = translator("vi");
	const format = createFormatters("vi");

	const badge = (status: string) =>
		codeLabel(BILLING_STATUSES, status, (known) => vi(`billing.status.${known}`), status.replaceAll("_", " "));
	assert.equal(badge("PAST_DUE"), "Quá hạn");
	assert.equal(badge("ON_HOLD"), "ON HOLD");

	const interval = (value: string) =>
		codeLabel(BILLING_INTERVALS, value, (known) => vi(`billing.intervalCode.${known}`));
	assert.equal(interval("YEARLY"), "Hằng năm");
	assert.equal(interval("WEEKLY"), "WEEKLY");

	const limit = (code: string) =>
		codeLabel(LIMIT_CODES, code, (known) => vi(`billing.limitRequests.limits.${known}`));
	assert.equal(limit("MAX_STORAGE_MB"), "Dung lượng (MB)");
	assert.equal(limit("MAX_AI_CREDITS"), "MAX_AI_CREDITS");

	const amount = (code: string, value: number) =>
		codeLabel(
			LIMIT_CODES,
			code,
			(known) => vi(`billing.limitRequests.amounts.${known}`, { amount: value }),
			`${format.number(value)} ${code}`,
		);
	assert.equal(amount("MAX_MEMBERS", 1500), "1.500 thành viên");
	assert.equal(amount("MAX_AI_CREDITS", 1500), "1.500 MAX_AI_CREDITS");

	const requestStatus = (status: string) =>
		codeLabel(LIMIT_REQUEST_STATUSES, status, (known) => vi(`billing.limitRequests.status.${known}`));
	assert.equal(requestStatus("REVOKED"), "Đã thu hồi");
	assert.equal(requestStatus("ESCALATED"), "ESCALATED");

	assert.deepEqual(errors, []);
});

test("preset rejection and revocation reasons keep the old English text", () => {
	assert.deepEqual(REVOCATION_REASONS, [
		"Violates our terms of service",
		"The workspace no longer needs a higher limit",
		"Granted by mistake",
	]);
	assert.deepEqual(REJECTION_REASONS, [
		"Current usage doesn't need a higher limit",
		"The amount is too high. Please send a smaller request",
		"Please contact us about a custom plan",
	]);
});

test("prices, compact money and commission rates follow en-US and vi-VN", () => {
	const en = { ...translator("en"), format: createFormatters("en") };
	const vi = { ...translator("vi"), format: createFormatters("vi") };

	assert.equal(en.format.currency(99000, "VND"), "₫99,000");
	assert.equal(vi.format.currency(99000, "VND"), "99.000 ₫");
	assert.equal(en.format.compactCurrency(1_500_000, "VND"), "1.5 million ₫");
	assert.equal(vi.format.compactCurrency(1_500_000, "VND"), "1,5 triệu ₫");

	assert.equal(en.t("billing.commission.rate", { rate: 7.5 }), "7.5%");
	assert.equal(vi.t("billing.commission.rate", { rate: 7.5 }), "7,5%");
	assert.equal(en.t("billing.commission.rate", { rate: 1666 / 100 }), "16.66%");
	assert.equal(en.t("billing.plans.discountOff", { discount: 16.67 }), "16.67% off");
	assert.equal(vi.t("billing.plans.discountOff", { discount: 16.67 }), "Giảm 16,67%");

	const limits = { min: PRICE_STEP, max: MAX_MONTHLY_AMOUNT, step: PRICE_STEP };
	assert.equal(
		en.t("billing.pricing.errors.amount", limits),
		"Monthly price must be from 1,000 to 1,000,000,000 ₫, in steps of 1,000 ₫.",
	);
	assert.equal(
		vi.t("billing.pricing.errors.amount", limits),
		"Giá tháng phải từ 1.000 đến 1.000.000.000 ₫, theo bước 1.000 ₫.",
	);
	assert.deepEqual([...en.errors, ...vi.errors], []);
});
