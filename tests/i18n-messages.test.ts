import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import IntlMessageFormat from "intl-messageformat";
import { createTranslator } from "use-intl/core";

type Messages = { [key: string]: string | Messages };

function readMessages(locale: string): Messages {
	const url = new URL(`../messages/${locale}.json`, import.meta.url);
	return JSON.parse(fs.readFileSync(url, "utf8")) as Messages;
}

function flatten(messages: Messages, prefix = ""): Map<string, string> {
	const result = new Map<string, string>();
	for (const [key, value] of Object.entries(messages)) {
		const path = prefix ? `${prefix}.${key}` : key;
		if (typeof value === "string") {
			result.set(path, value);
		} else {
			for (const [nested, text] of flatten(value, path)) {
				result.set(nested, text);
			}
		}
	}
	return result;
}

type AstNode = {
	type: number;
	value?: string;
	options?: Record<string, { value: AstNode[] }>;
	children?: AstNode[];
};

// Node types from @formatjs/icu-messageformat-parser: 1 argument, 2 number,
// 3 date, 4 time, 5 select, 6 plural, 8 tag.
const ARGUMENT_TYPES = new Set([1, 2, 3, 4, 5, 6]);
const TAG_TYPE = 8;

function collect(nodes: AstNode[], args: Set<string>, tags: Set<string>) {
	for (const node of nodes) {
		if (ARGUMENT_TYPES.has(node.type) && node.value) {
			args.add(node.value);
		}
		if (node.type === TAG_TYPE && node.value) {
			tags.add(node.value);
		}
		for (const option of Object.values(node.options ?? {})) {
			collect(option.value, args, tags);
		}
		collect(node.children ?? [], args, tags);
	}
}

function parse(message: string, locale: string) {
	const ast = new IntlMessageFormat(message, locale).getAst() as AstNode[];
	const args = new Set<string>();
	const tags = new Set<string>();
	collect(ast, args, tags);
	return { args: [...args].sort(), tags: [...tags].sort() };
}

const en = readMessages("en");
const vi = readMessages("vi");
const flatEn = flatten(en);
const flatVi = flatten(vi);

test("both locales have the same keys", () => {
	assert.deepEqual([...flatVi.keys()].sort(), [...flatEn.keys()].sort());
});

test("no message is empty", () => {
	for (const [locale, flat] of [
		["en", flatEn],
		["vi", flatVi],
	] as const) {
		for (const [key, value] of flat) {
			assert.ok(value.trim().length > 0, `${locale}.${key} is empty`);
		}
	}
});

test("every message is valid ICU and uses the same arguments and rich tags in both locales", () => {
	for (const [key, enMessage] of flatEn) {
		const viMessage = flatVi.get(key);
		assert.ok(viMessage !== undefined, `vi.${key} is missing`);

		const enParts = parse(enMessage, "en");
		const viParts = parse(viMessage, "vi");

		assert.deepEqual(viParts.args, enParts.args, `arguments differ at ${key}`);
		assert.deepEqual(viParts.tags, enParts.tags, `rich tags differ at ${key}`);
	}
});

test("argument extraction reads variables nested in plural and select", () => {
	const parts = parse(
		"{count, plural, one {# by {name}} other {<b>{count}</b> {kind, select, a {{who}} other {}}}}",
		"en",
	);
	assert.deepEqual(parts.args, ["count", "kind", "name", "who"]);
	assert.deepEqual(parts.tags, ["b"]);
});

function translator(locale: "en" | "vi") {
	const errors: string[] = [];
	const t = createTranslator({
		locale,
		messages: locale === "en" ? en : vi,
		onError: (error) => errors.push(error.code),
	});
	return { t, errors };
}

test("pagination summary handles 0, 1, 2 and 1,000 records in both locales", () => {
	const expected = {
		en: [
			"Showing 0–0 of 0 records",
			"Showing 1–1 of 1 record",
			"Showing 1–2 of 2 records",
			"Showing 1–25 of 1,000 records",
		],
		vi: [
			"Hiển thị 0–0 trên 0 bản ghi",
			"Hiển thị 1–1 trên 1 bản ghi",
			"Hiển thị 1–2 trên 2 bản ghi",
			"Hiển thị 1–25 trên 1.000 bản ghi",
		],
	};
	const cases = [
		{ first: 0, last: 0, total: 0 },
		{ first: 1, last: 1, total: 1 },
		{ first: 1, last: 2, total: 2 },
		{ first: 1, last: 25, total: 1000 },
	];

	for (const locale of ["en", "vi"] as const) {
		const { t, errors } = translator(locale);
		assert.deepEqual(
			cases.map((values) => t("pagination.summary", values)),
			expected[locale],
		);
		assert.deepEqual(errors, []);
	}
});

test("trend period labels handle 1, 2 and 1,000 days in both locales", () => {
	const { t: tEn } = translator("en");
	const { t: tVi } = translator("vi");

	assert.equal(tEn("trendChart.lastDays", { days: 1 }), "Last 1 day");
	assert.equal(tEn("trendChart.lastDays", { days: 2 }), "Last 2 days");
	assert.equal(tEn("trendChart.lastDays", { days: 1000 }), "Last 1,000 days");
	assert.equal(tVi("trendChart.lastDays", { days: 0 }), "0 ngày gần nhất");
	assert.equal(tVi("trendChart.lastDays", { days: 1000 }), "1.000 ngày gần nhất");
	assert.equal(
		tEn("trendChart.chartLabel", { title: "Signups", days: 30 }),
		"Signups, last 30 days (UTC)",
	);
});

test("a missing key reports MISSING_MESSAGE instead of failing silently", () => {
	const { t, errors } = translator("vi");
	(t as unknown as (key: string) => string)("pagination.unknownKey");
	assert.deepEqual(errors, ["MISSING_MESSAGE"]);
});
