import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { createTranslator } from "use-intl/core";

import { codeLabel } from "../src/i18n/code-label.ts";
import { AI_CAPABILITIES, ASK_STATUSES } from "../src/modules/ai/utils/ai-labels.ts";
import { AI_GENERATION_STATUSES } from "../src/modules/ai/types/index.ts";
import { KNOWN_QUEUES } from "../src/modules/jobs/utils/queue-labels.ts";
import {
	NOTIFICATION_SENDERS,
	NOTIFICATION_TYPES,
	SLACK_DELIVERY_STATUSES,
} from "../src/modules/notifications/utils/notification-labels.ts";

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

// English labels from the code before translation.
const OLD_QUEUES: Record<string, [string, string]> = {
	"billing-subscription-expiry": ["Subscription expiry", "Reminds owners and downgrades expired plans"],
	"google-calendar-sync": ["Google Calendar sync", "Syncs connected Google calendars"],
	"slack-delivery": ["Slack notifications", "Sends notifications to Slack"],
	"slack-unfurl": ["Slack link previews", "Shows page previews for links posted in Slack"],
	"template-thumbnail": ["Template thumbnails", "Renders preview images for templates"],
};

const OLD_NOTIFICATION_TYPES: Record<string, string> = {
	"system.announcement": "System announcement",
	"system.maintenance": "System maintenance",
	"account.security": "Account security",
	"account.password_changed": "Password changed",
	"account.email_verified": "Email verified",
	"workspace.invite": "Workspace invite",
	"workspace.invite_accepted": "Workspace invite accepted",
	"workspace.member_joined": "Member joined workspace",
	"workspace.member_removed": "Member removed from workspace",
	"workspace.limit_request_approved": "Limit request approved",
	"workspace.limit_request_rejected": "Limit request rejected",
	"workspace.limit_grant_revoked": "Approved limit revoked",
	"teamspace.invitation_received": "Teamspace invitation",
	"teamspace.ownership_transferred": "Teamspace ownership transferred",
	"page.access.requested": "Page access requested",
	"page.access.approved": "Page access approved",
	"page.access.rejected": "Page access rejected",
	"page.edit.requested": "Page edit requested",
	"page.edit.approved": "Page edit approved",
	"page.edit.rejected": "Page edit rejected",
	"page.mentioned": "Mentioned in a page",
	"comment.mentioned": "Mentioned in a comment",
	"comment.replied": "Reply to a comment",
};

const OLD_LABELS: Array<[string, Record<string, string>]> = [
	["notifications.types", OLD_NOTIFICATION_TYPES],
	["notifications.senders", { USER: "Sent by a user", SYSTEM: "Sent by the system" }],
	["notifications.slackStatuses", { SENT: "Delivered", FAILED: "Failed" }],
	[
		"ai.capabilities",
		{
			GENERATE_PAGE_COMPOSITION: "Generate page",
			GENERATE_PAGE_MODIFICATION_PLAN: "Edit page",
			"writing.improve": "Improve writing",
		},
	],
	[
		"ai.statuses",
		{
			PROCESSING: "Processing",
			COMPLETED: "Completed",
			APPLIED: "Applied",
			DISCARDED: "Discarded",
			FAILED: "Failed",
		},
	],
	[
		"ai.askStatuses",
		{
			GENERATION_CREATED: "Draft created",
			NEEDS_CLARIFICATION: "Needed clarification",
			ERROR: "Error",
		},
	],
];

const COUNTS = [0, 1, 2, 1000];

const COUNT_KEYS: Record<string, { en: string[]; vi: string[] }> = {
	"notifications.daily.tooltipTotal": {
		en: ["0 notifications", "1 notification", "2 notifications", "1,000 notifications"],
		vi: ["0 thông báo", "1 thông báo", "2 thông báo", "1.000 thông báo"],
	},
	"notifications.breakdowns.tries": {
		en: ["0 tries", "1 try", "2 tries", "1,000 tries"],
		vi: ["0 lần thử", "1 lần thử", "2 lần thử", "1.000 lần thử"],
	},
	"notifications.overview.slackTotal": {
		en: ["0 Slack deliveries", "1 Slack deliveries", "2 Slack deliveries", "1,000 Slack deliveries"],
		vi: ["0 lượt gửi Slack", "1 lượt gửi Slack", "2 lượt gửi Slack", "1.000 lượt gửi Slack"],
	},
	"ai.daily.tooltipTotal": {
		en: ["0 requests", "1 request", "2 requests", "1,000 requests"],
		vi: ["0 yêu cầu", "1 yêu cầu", "2 yêu cầu", "1.000 yêu cầu"],
	},
	"ai.breakdowns.tokens": {
		en: ["0 tokens", "1 token", "2 tokens", "1,000 tokens"],
		vi: ["0 token", "1 token", "2 token", "1.000 token"],
	},
	"ai.generations.count": {
		en: ["0 requests", "1 request", "2 requests", "1,000 requests"],
		vi: ["0 yêu cầu", "1 yêu cầu", "2 yêu cầu", "1.000 yêu cầu"],
	},
	"jobs.failures.queueOption": {
		en: ["Q (0)", "Q (1)", "Q (2)", "Q (1,000)"],
		vi: ["Q (0)", "Q (1)", "Q (2)", "Q (1.000)"],
	},
};

test("jobs, notifications and ai keys exist in both locales with the same shape", () => {
	for (const namespace of ["jobs", "notifications", "ai"]) {
		const en = leafKeys(messages.en[namespace] as Messages).sort();
		const vi = leafKeys(messages.vi[namespace] as Messages).sort();
		assert.ok(en.length > 40, `${namespace}: ${en.length} keys`);
		assert.deepEqual(vi, en, namespace);
	}
});

test("Vietnamese messages use plain numbers, not plural forms", () => {
	for (const namespace of ["jobs", "notifications", "ai"]) {
		const tree = messages.vi[namespace] as Messages;
		for (const key of leafKeys(tree)) {
			const value = key.split(".").reduce<string | Messages>((node, part) => (node as Messages)[part], tree);
			assert.doesNotMatch(value as string, /plural/, `${namespace}.${key}`);
		}
	}
});

test("counted phrases handle 0, 1, 2 and 1,000 in both locales", () => {
	for (const locale of ["en", "vi"] as const) {
		const { t, errors } = translator(locale);
		for (const [key, expected] of Object.entries(COUNT_KEYS)) {
			assert.deepEqual(
				COUNTS.map((count) => t(key, { count, queue: "Q" })),
				expected[locale],
				`${locale}.${key}`,
			);
		}
		assert.deepEqual(errors, []);
	}
});

test("daily summaries count items and days in both locales", () => {
	const en = translator("en");
	const vi = translator("vi");

	assert.equal(
		en.t("notifications.daily.summary", { total: 1, activeDays: 1, days: 1, read: 0 }),
		"1 notification on 1 of 1 day, 0 read.",
	);
	assert.equal(
		en.t("notifications.daily.summary", { total: 1200, activeDays: 12, days: 30, read: 1000 }),
		"1,200 notifications on 12 of 30 days, 1,000 read.",
	);
	assert.equal(
		vi.t("notifications.daily.summary", { total: 1200, activeDays: 12, days: 30, read: 1000 }),
		"1.200 thông báo trong 12/30 ngày, 1.000 đã đọc.",
	);
	assert.equal(
		en.t("ai.daily.summary", { total: 2, activeDays: 2, days: 7, failed: 1 }),
		"2 requests on 2 of 7 days, 1 failed.",
	);
	assert.equal(
		vi.t("ai.daily.summary", { total: 2000, activeDays: 2, days: 7, failed: 1 }),
		"2.000 yêu cầu trong 2/7 ngày, 1 lỗi.",
	);
	assert.equal(en.t("notifications.lastDays", { days: 90 }), "Last 90 days");
	assert.equal(vi.t("ai.lastDays", { days: 90 }), "90 ngày qua");
	assert.equal(
		vi.t("jobs.retry.description", { job: "sync", id: "42", queue: "Đồng bộ" }).startsWith("sync (#42) "),
		true,
	);
	assert.deepEqual([...en.errors, ...vi.errors], []);
});

test("every known code has a message in both locales", () => {
	const groups: Array<[string, readonly string[]]> = [
		["notifications.types", NOTIFICATION_TYPES],
		["notifications.senders", NOTIFICATION_SENDERS],
		["notifications.slackStatuses", SLACK_DELIVERY_STATUSES],
		["ai.capabilities", AI_CAPABILITIES],
		["ai.statuses", AI_GENERATION_STATUSES],
		["ai.askStatuses", ASK_STATUSES],
	];
	for (const locale of ["en", "vi"] as const) {
		const { t, errors } = translator(locale);
		for (const [namespace, codes] of groups) {
			for (const code of codes) assert.notEqual(t(`${namespace}.${code}`), `${namespace}.${code}`);
		}
		for (const name of KNOWN_QUEUES) {
			t(`jobs.queueNames.${name}.label`);
			t(`jobs.queueNames.${name}.description`);
		}
		assert.deepEqual(errors, [], locale);
	}
});

test("English labels equal the labels before translation", () => {
	const { t } = translator("en");
	for (const [namespace, labels] of OLD_LABELS) {
		for (const [code, label] of Object.entries(labels)) {
			assert.equal(t(`${namespace}.${code}`), label, `${namespace}.${code}`);
		}
	}
	assert.deepEqual(Object.keys(OLD_QUEUES).sort(), [...KNOWN_QUEUES].sort());
	for (const [name, [label, description]] of Object.entries(OLD_QUEUES)) {
		assert.equal(t(`jobs.queueNames.${name}.label`), label);
		assert.equal(t(`jobs.queueNames.${name}.description`), description);
	}
	assert.deepEqual(Object.keys(OLD_NOTIFICATION_TYPES).sort(), [...NOTIFICATION_TYPES].sort());
});

test("known codes are translated and unknown codes keep the raw code", () => {
	const { t: vi, errors } = translator("vi");

	const type = (code: string) =>
		codeLabel(NOTIFICATION_TYPES, code, (known) => vi(`notifications.types.${known}`));
	assert.equal(type("page.access.requested"), "Yêu cầu quyền xem trang");
	assert.equal(type("page.archived"), "page.archived");

	const capability = (code: string) =>
		codeLabel(AI_CAPABILITIES, code, (known) => vi(`ai.capabilities.${known}`));
	assert.equal(capability("writing.improve"), "Cải thiện văn bản");
	assert.equal(capability("writing.translate"), "writing.translate");

	const status = (code: string) =>
		codeLabel(AI_GENERATION_STATUSES, code, (known) => vi(`ai.statuses.${known}`));
	assert.equal(status("APPLIED"), "Đã áp dụng");
	assert.equal(status("QUEUED"), "QUEUED");

	const sender = (code: string) =>
		codeLabel(NOTIFICATION_SENDERS, code, (known) => vi(`notifications.senders.${known}`));
	assert.equal(sender("SYSTEM"), "Do hệ thống gửi");
	assert.equal(sender("BOT"), "BOT");

	const queue = (name: string) =>
		codeLabel(KNOWN_QUEUES, name, (known) => vi(`jobs.queueNames.${known}.label`));
	assert.equal(queue("slack-delivery"), "Thông báo Slack");
	assert.equal(queue("email-digest"), "email-digest");

	assert.deepEqual(errors, []);
});
