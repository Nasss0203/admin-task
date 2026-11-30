import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { createTranslator } from "use-intl/core";

import { codeLabel } from "../src/i18n/code-label.ts";
import { SYSTEM_ROLES } from "../src/modules/users/utils/user-labels.ts";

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
	"users.table.count": {
		en: ["0 users", "1 user", "2 users", "1,000 users"],
		vi: ["0 người dùng", "1 người dùng", "2 người dùng", "1.000 người dùng"],
	},
	"workspaces.table.count": {
		en: ["0 workspaces", "1 workspace", "2 workspaces", "1,000 workspaces"],
		vi: ["0 workspace", "1 workspace", "2 workspace", "1.000 workspace"],
	},
	"workspaces.tabs.memberCount": {
		en: ["0 members", "1 member", "2 members", "1,000 members"],
		vi: ["0 thành viên", "1 thành viên", "2 thành viên", "1.000 thành viên"],
	},
	"workspaces.tabs.teamspaceCount": {
		en: ["0 teamspaces", "1 teamspace", "2 teamspaces", "1,000 teamspaces"],
		vi: ["0 teamspace", "1 teamspace", "2 teamspace", "1.000 teamspace"],
	},
	"workspaces.tabs.pageCount": {
		en: ["0 pages", "1 page", "2 pages", "1,000 pages"],
		vi: ["0 trang", "1 trang", "2 trang", "1.000 trang"],
	},
	"accessControl.roles.permissionCount": {
		en: ["0 permissions", "1 permission", "2 permissions", "1,000 permissions"],
		vi: ["0 quyền", "1 quyền", "2 quyền", "1.000 quyền"],
	},
	"dashboard.stats.teamspacesInside": {
		en: ["0 teamspaces inside", "1 teamspace inside", "2 teamspaces inside", "1,000 teamspaces inside"],
		vi: ["0 teamspace bên trong", "1 teamspace bên trong", "2 teamspace bên trong", "1.000 teamspace bên trong"],
	},
	"dashboard.stats.filesUploaded": {
		en: ["0 files uploaded", "1 file uploaded", "2 files uploaded", "1,000 files uploaded"],
		vi: ["0 file đã tải lên", "1 file đã tải lên", "2 file đã tải lên", "1.000 file đã tải lên"],
	},
	"users.overview.inLast7Days": {
		en: ["0 in the last 7 days", "1 in the last 7 days", "2 in the last 7 days", "1,000 in the last 7 days"],
		vi: ["0 trong 7 ngày gần nhất", "1 trong 7 ngày gần nhất", "2 trong 7 ngày gần nhất", "1.000 trong 7 ngày gần nhất"],
	},
	"workspaces.tabs.members": {
		en: ["Members (0)", "Members (1)", "Members (2)", "Members (1,000)"],
		vi: ["Thành viên (0)", "Thành viên (1)", "Thành viên (2)", "Thành viên (1.000)"],
	},
};

test("counted phrases handle 0, 1, 2 and 1,000 in both locales", () => {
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

test("dashboard trend summary places every count in both locales", () => {
	const { t: en } = translator("en");
	const { t: vi } = translator("vi");

	assert.equal(
		en("dashboard.trend.summary", { users: 1, workspaces: 0, pages: 1000, days: 1 }),
		"1 new user · 0 new workspaces · 1,000 new pages in the last 1 day",
	);
	assert.equal(
		en("dashboard.trend.summary", { users: 2, workspaces: 1, pages: 2, days: 30 }),
		"2 new users · 1 new workspace · 2 new pages in the last 30 days",
	);
	assert.equal(
		vi("dashboard.trend.summary", { users: 1000, workspaces: 2, pages: 0, days: 7 }),
		"1.000 người dùng mới · 2 workspace mới · 0 trang mới trong 7 ngày gần nhất",
	);
});

test("known roles are translated and unknown roles keep their code", () => {
	const { t: vi, errors } = translator("vi");
	const label = (role: string) =>
		codeLabel(SYSTEM_ROLES, role, (code) => vi(`users.roles.${code}`));

	assert.equal(label("SUPER_ADMIN"), "Quản trị cấp cao");
	assert.equal(label("SYSTEM_ADMIN"), "Quản trị hệ thống");
	assert.equal(label("USER"), "Người dùng");
	assert.equal(label("AUDITOR"), "AUDITOR");
	assert.equal(label(""), "");
	assert.deepEqual(errors, []);
});

test("known meters are translated and unknown meters keep the feature name", () => {
	const meters = ["MAX_MEMBERS", "MAX_TEAMSPACES", "MAX_STORAGE_MB", "AI_REQUESTS_MONTHLY"] as const;
	const { t: en } = translator("en");
	const { t: vi, errors } = translator("vi");
	const label = (t: typeof en, code: string, name: string) =>
		codeLabel(meters, code, (known) => t(`workspaces.usage.meters.${known}`), name);

	assert.equal(label(en, "AI_REQUESTS_MONTHLY", "AI"), "AI requests");
	assert.equal(label(vi, "MAX_STORAGE_MB", "Storage"), "Lưu trữ");
	assert.equal(label(vi, "MAX_PAGES", "Max pages"), "Max pages");
	assert.deepEqual(errors, []);
});

test("every role, meter, visibility and permission area has a message", () => {
	for (const locale of ["en", "vi"] as const) {
		const { t, errors } = translator(locale);
		for (const role of SYSTEM_ROLES) t(`users.roles.${role}`);
		for (const code of ["MAX_MEMBERS", "MAX_TEAMSPACES", "MAX_STORAGE_MB", "AI_REQUESTS_MONTHLY"]) {
			t(`workspaces.usage.meters.${code}`);
		}
		for (const code of ["OPEN", "CLOSED", "PRIVATE"]) t(`workspaces.tabs.visibilities.${code}`);
		for (const area of [
			"access", "ai", "audit", "billing", "dashboard", "jobs", "notifications",
			"sessions", "sites", "template-categories", "templates", "users", "workspaces",
		]) {
			t(`accessControl.roles.areas.${area}`);
		}
		assert.deepEqual(errors, [], locale);
	}
	assert.equal(
		translator("en").t("accessControl.roles.areas.template-categories"),
		"Template categories",
	);
});
