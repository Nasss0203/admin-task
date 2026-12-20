import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { createTranslator } from "use-intl/core";

import { codeLabel } from "../src/i18n/code-label.ts";
import { ACTIVITY_ENTITY_TYPES, ADMIN_ACTIONS } from "../src/modules/security/types/index.ts";
import { describeUserAgent } from "../src/modules/security/utils/describe-user-agent.ts";
import {
	ADMIN_ACTION_TARGET_TYPES,
	LOGIN_FAILURE_REASONS,
	LOGIN_METHODS,
	humanize,
} from "../src/modules/security/utils/security-codes.ts";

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

const COUNTS = [0, 1, 2, 1000];

const COUNT_KEYS: Record<string, { en: string[]; vi: string[] }> = {
	"security.activity.count": {
		en: ["0 activities", "1 activity", "2 activities", "1,000 activities"],
		vi: ["0 hoạt động", "1 hoạt động", "2 hoạt động", "1.000 hoạt động"],
	},
	"security.sessions.count": {
		en: ["0 sessions", "1 session", "2 sessions", "1,000 sessions"],
		vi: ["0 phiên", "1 phiên", "2 phiên", "1.000 phiên"],
	},
	"security.signIns.count": {
		en: ["0 attempts", "1 attempt", "2 attempts", "1,000 attempts"],
		vi: ["0 lượt", "1 lượt", "2 lượt", "1.000 lượt"],
	},
	"security.adminActions.count": {
		en: ["0 actions", "1 action", "2 actions", "1,000 actions"],
		vi: ["0 thao tác", "1 thao tác", "2 thao tác", "1.000 thao tác"],
	},
	"publishedSites.table.count": {
		en: ["0 sites", "1 site", "2 sites", "1,000 sites"],
		vi: ["0 site", "1 site", "2 site", "1.000 site"],
	},
	"templates.table.count": {
		en: ["0 templates", "1 template", "2 templates", "1,000 templates"],
		vi: ["0 mẫu", "1 mẫu", "2 mẫu", "1.000 mẫu"],
	},
	"templates.table.purchases": {
		en: ["0 purchases", "1 purchase", "2 purchases", "1,000 purchases"],
		vi: ["0 lượt mua", "1 lượt mua", "2 lượt mua", "1.000 lượt mua"],
	},
	"templates.categories.count": {
		en: ["0 categories", "1 category", "2 categories", "1,000 categories"],
		vi: ["0 danh mục", "1 danh mục", "2 danh mục", "1.000 danh mục"],
	},
	"templates.overview.draftCount": {
		en: ["0 draft", "1 draft", "2 draft", "1,000 draft"],
		vi: ["0 bản nháp", "1 bản nháp", "2 bản nháp", "1.000 bản nháp"],
	},
};

test("phase 3 counted phrases handle 0, 1, 2 and 1,000 in both locales", () => {
	for (const locale of ["en", "vi"] as const) {
		const { t, errors } = translator(locale);
		for (const [key, expected] of Object.entries(COUNT_KEYS)) {
			assert.deepEqual(
				COUNTS.map((count) => t(key, { count })),
				expected[locale],
				`${locale}.${key}`,
			);
		}
		assert.deepEqual(errors, []);
	}
});

test("removal reason length counter formats numbers per locale", () => {
	const values = { length: 1000, max: 500, min: 3 };
	assert.equal(
		translator("en").t("publishedSites.moderation.reasonLength", values),
		"1,000 / 500 characters, at least 3.",
	);
	assert.equal(
		translator("vi").t("publishedSites.moderation.reasonLength", values),
		"1.000 / 500 ký tự, tối thiểu 3.",
	);
});

test("every security, site and template code has a message in both locales", () => {
	const groups: Array<[string, readonly string[]]> = [
		["security.entityTypes", ACTIVITY_ENTITY_TYPES],
		["security.actionTypes", ADMIN_ACTIONS],
		["security.targetTypes", ADMIN_ACTION_TARGET_TYPES],
		["security.loginReasons", LOGIN_FAILURE_REASONS],
		["security.loginMethods", LOGIN_METHODS],
		["publishedSites.detail.notLiveReasons", ["SITE_DISABLED", "UNPUBLISHED", "PAGE_IN_TRASH", "NOT_REACHABLE"]],
		["templates.status", ["PUBLISHED", "DRAFT"]],
		["templates.offer", ["FREE", "PAID"]],
	];
	for (const locale of ["en", "vi"] as const) {
		const { t, errors } = translator(locale);
		for (const [namespace, codes] of groups) {
			for (const code of codes) t(`${namespace}.${code}`);
		}
		assert.deepEqual(errors, [], locale);
	}
});

test("English action, target and object labels match the old humanized display", () => {
	const { t } = translator("en");
	for (const [namespace, codes] of [
		["security.entityTypes", ACTIVITY_ENTITY_TYPES],
		["security.actionTypes", ADMIN_ACTIONS],
		["security.targetTypes", ADMIN_ACTION_TARGET_TYPES],
	] as const) {
		for (const code of codes) {
			assert.equal(t(`${namespace}.${code}`), humanize(code), `${namespace}.${code}`);
		}
	}
});

test("known security codes are translated and unknown codes keep the old display", () => {
	const { t: vi, errors } = translator("vi");

	const action = (code: string) =>
		codeLabel(ADMIN_ACTIONS, code, (known) => vi(`security.actionTypes.${known}`), humanize(code));
	assert.equal(action("USER_ROLE_CHANGED"), "Đổi vai trò người dùng");
	assert.equal(action("FUTURE_ACTION_DONE"), "Future action done");

	const entity = (code: string) =>
		codeLabel(ACTIVITY_ENTITY_TYPES, code, (known) => vi(`security.entityTypes.${known}`), humanize(code));
	assert.equal(entity("DATABASE_ROW"), "Dòng cơ sở dữ liệu");
	assert.equal(entity("WIDGET"), "Widget");

	const target = (code: string) =>
		codeLabel(ADMIN_ACTION_TARGET_TYPES, code, (known) => vi(`security.targetTypes.${known}`), humanize(code));
	assert.equal(target("PUBLISHED_SITE"), "Trang đã xuất bản");
	assert.equal(target("FUTURE_TARGET"), "Future target");

	const reason = (code: string) =>
		codeLabel(LOGIN_FAILURE_REASONS, code, (known) => vi(`security.loginReasons.${known}`));
	assert.equal(reason("WRONG_PASSWORD"), "Sai mật khẩu");
	assert.equal(reason("NEW_REASON_CODE"), "NEW_REASON_CODE");

	const method = (code: string) =>
		codeLabel(LOGIN_METHODS, code, (known) => vi(`security.loginMethods.${known}`));
	assert.equal(method("PASSWORD"), "Mật khẩu");
	assert.equal(method("PASSKEY"), "PASSKEY");

	const notLive = (code: string) =>
		codeLabel(
			["SITE_DISABLED", "UNPUBLISHED", "PAGE_IN_TRASH", "NOT_REACHABLE"] as const,
			code,
			(known) => vi(`publishedSites.detail.notLiveReasons.${known}`),
			"",
		);
	assert.equal(notLive("PAGE_IN_TRASH"), "Trang trong thùng rác");
	assert.equal(notLive("QUARANTINED"), "");

	assert.deepEqual(errors, []);
});

test("describeUserAgent uses the given text and keeps browser and system names", () => {
	for (const locale of ["en", "vi"] as const) {
		const { t } = translator(locale);
		const text = { unknown: t("security.userAgent.unknown"), other: t("security.userAgent.other") };
		const expected = locale === "en" ? ["Unknown", "Other client"] : ["Không rõ", "Ứng dụng khác"];

		assert.equal(describeUserAgent(null, text), expected[0]);
		assert.equal(describeUserAgent("", text), expected[0]);
		assert.equal(describeUserAgent("curl/8.0", text), expected[1]);
		assert.equal(
			describeUserAgent(
				"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36",
				text,
			),
			"Chrome · Windows",
		);
		assert.equal(
			describeUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/605.1", text),
			"Safari · iOS",
		);
	}
});
