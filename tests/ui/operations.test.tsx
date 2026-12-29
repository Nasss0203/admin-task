import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { fakeApi } from "./support/fake-api";
import {
	accessRoles,
	aiGeneration,
	aiOverview,
	expiryQueue,
	failedJob,
	lan,
	lockedMinh,
	notificationOverview,
	page,
	rootAsUser,
	slackQueue,
} from "./support/fixtures";
import { choose, currentUrl, dialog, renderApp, rowOf } from "./support/render-app";

describe("background jobs", () => {
	const FAILED = "/admin/jobs/queues/slack-delivery/failed";

	function mockQueues() {
		fakeApi.on("GET /admin/jobs/queues", {
			checkedAt: "2026-12-12T08:00:00.000Z",
			queues: [expiryQueue, slackQueue],
		});
		fakeApi.on(`GET ${FAILED}`, {
			queue: "slack-delivery",
			...page([failedJob, { ...failedJob, id: null, name: "lost-job", failedReason: null }]),
		});
	}

	it("opens the queue that has failures and retries a job", async () => {
		mockQueues();
		fakeApi.on(`POST ${FAILED}/77/retry`, {
			queue: "slack-delivery",
			jobId: "77",
			jobName: "deliver-message",
			retriedAt: "2026-12-12T08:00:00.000Z",
		});
		const { user } = await renderApp("/jobs");
		const row = within(await rowOf("deliver-message"));
		expect(row.getByText("channel_not_found")).toBeInTheDocument();
		expect(within(await rowOf("lost-job")).queryByRole("button")).not.toBeInTheDocument();

		await user.click(row.getByRole("button", { name: /Retry/ }));
		const confirm = await dialog();
		await user.click(confirm.getByRole("button", { name: "Retry job" }));

		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
		expect(fakeApi.requests(`POST ${FAILED}/77/retry`)).toHaveLength(1);
	});

	it("loads failures of another queue", async () => {
		mockQueues();
		fakeApi.on("GET /admin/jobs/queues/billing-subscription-expiry/failed", {
			queue: "billing-subscription-expiry",
			...page([]),
		});
		const { user } = await renderApp("/jobs");
		await rowOf("deliver-message");
		expect(screen.getByText("Paused")).toBeInTheDocument();

		await choose(
			user,
			screen.getByRole("combobox", { name: "Queue" }),
			"Subscription expiry (0)",
		);

		expect(
			await screen.findByText("No failed jobs are stored in this queue."),
		).toBeInTheDocument();
	});

	it("shows a failed load and a missing permission", async () => {
		fakeApi.fail("GET /admin/jobs/queues", 503, "Redis is down");
		const view = await renderApp("/jobs");
		expect(await screen.findByText("Redis is down")).toBeInTheDocument();
		view.unmount();

		await renderApp("/jobs", { permissions: [] });
		expect(
			await screen.findByText("You don't have permission to view background jobs."),
		).toBeInTheDocument();
	});
});

describe("AI operations", () => {
	it("shows usage, errors and each request", async () => {
		fakeApi.on("GET /admin/ai/overview", aiOverview);
		fakeApi.on("GET /admin/ai/generations", {
			...page([aiGeneration]),
			since: aiOverview.since,
		});
		const { user } = await renderApp("/ai");
		expect(await screen.findByText("Most common: AI_TIMEOUT")).toBeInTheDocument();
		expect(screen.getByText("12,000 prompt · 8,000 completion")).toBeInTheDocument();
		const chart = screen.getByRole("img", {
			name: "AI requests per day: 40 requests, 4 failed. 12,000 prompt tokens, 8,000 completion tokens.",
		});
		expect(
			[...chart.querySelectorAll("polyline")].map((line) => line.getAttribute("points")),
		).toEqual(["0.5,20000 1.5,8000", "0.5,20000 1.5,12000"]);
		expect(within(chart).getByText("12,000 prompt tokens")).toBeInTheDocument();
		expect(within(chart).getByText("8,000 completion tokens")).toBeInTheDocument();
		expect(screen.getByText("20K")).toBeInTheDocument();
		const row = within(await rowOf("Model did not answer in time"));
		expect(row.getByRole("link", { name: "Design Studio" })).toHaveAttribute(
			"href",
			"/workspaces/ws-design",
		);

		await choose(
			user,
			screen.getByRole("combobox", { name: "Filter by status" }),
			"Completed",
		);
		await choose(
			user,
			screen.getByRole("combobox", { name: "Filter by feature" }),
			"Generate page",
		);
		await waitFor(() =>
			expect(fakeApi.lastRequest("GET /admin/ai/generations")?.params).toMatchObject({
				days: 30,
				status: "COMPLETED",
				capability: "GENERATE_PAGE_COMPOSITION",
			}),
		);

		await choose(user, screen.getByRole("combobox", { name: "Period" }), "Last 7 days");
		expect(currentUrl()).toBe("/ai?days=7");
		expect(fakeApi.lastRequest("GET /admin/ai/overview")?.params).toEqual({ days: 7 });
	});

	it("shows empty sections when AI was not used", async () => {
		fakeApi.on("GET /admin/ai/overview", {
			...aiOverview,
			generations: {
				total: 0,
				failed: 0,
				processing: 0,
				succeeded: 0,
				successRate: null,
				byStatus: [],
			},
			tokens: { prompt: 0, completion: 0, total: 0 },
			byDay: [
				{ date: "2026-12-11", total: 0, failed: 0, promptTokens: 0, completionTokens: 0 },
			],
			byCapability: [],
			byModel: [],
			topWorkspaces: [],
			topErrors: [],
			askEvents: [],
		});
		fakeApi.on("GET /admin/ai/generations", { ...page([]), since: aiOverview.since });
		await renderApp("/ai");

		expect(
			await screen.findByText("No workspace used AI in this period."),
		).toBeInTheDocument();
		expect(screen.getByText("No errors in this period.")).toBeInTheDocument();
		expect(
			screen
				.getByRole("img", { name: "AI requests per day: 0 requests, 0 failed" })
				.querySelector("polyline"),
		).toBeNull();
		expect(screen.queryByText("Prompt tokens")).not.toBeInTheDocument();
	});

	it("shows a failed load and a missing permission", async () => {
		fakeApi.fail("GET /admin/ai/overview", 500, "AI statistics failed");
		fakeApi.fail("GET /admin/ai/generations", 500, "AI requests failed");
		const view = await renderApp("/ai");
		expect(await screen.findByText("AI statistics failed")).toBeInTheDocument();
		expect(await screen.findByText("AI requests failed")).toBeInTheDocument();
		view.unmount();

		await renderApp("/ai", { permissions: [] });
		expect(
			await screen.findByText("You don't have permission to view AI statistics."),
		).toBeInTheDocument();
	});
});

describe("notifications", () => {
	it("shows read rate and Slack failures for the period", async () => {
		fakeApi.on("GET /admin/notifications/overview", notificationOverview);
		const { user } = await renderApp("/notifications");
		expect(await screen.findByText("60 read · 20 unread")).toBeInTheDocument();
		expect(screen.getByText("channel_not_found")).toBeInTheDocument();
		expect(screen.getByText("Mentioned in a comment")).toBeInTheDocument();

		await choose(user, screen.getByRole("combobox", { name: "Period" }), "Last 90 days");

		await waitFor(() =>
			expect(
				fakeApi.lastRequest("GET /admin/notifications/overview")?.params,
			).toEqual({ days: 90 }),
		);
	});

	it("shows a failed load and a missing permission", async () => {
		fakeApi.fail("GET /admin/notifications/overview", 500, "Statistics failed");
		const view = await renderApp("/notifications");
		expect(await screen.findByText("Statistics failed")).toBeInTheDocument();
		view.unmount();

		await renderApp("/notifications", { permissions: [] });
		expect(
			await screen.findByText(
				"You don't have permission to view notification statistics.",
			),
		).toBeInTheDocument();
	});
});

describe("access control", () => {
	it("marks the admin's own account and changes another admin's role", async () => {
		fakeApi.on("GET /admin/access/roles", accessRoles);
		fakeApi.onRequest("GET /admin/users", ({ params }) =>
			page(params.systemRole === "SUPER_ADMIN" ? [rootAsUser] : [lockedMinh]),
		);
		fakeApi.on("PATCH /admin/users/user-minh/role", {
			id: lockedMinh.id,
			systemRole: "USER",
			updatedAt: lan.createdAt,
		});
		const { user } = await renderApp("/access-control");
		const own = within(await rowOf("root@example.test"));
		expect(own.getByText("You")).toBeInTheDocument();
		expect(own.queryByRole("button")).not.toBeInTheDocument();
		expect(await screen.findByText("20 / 20")).toBeInTheDocument();

		await choose(
			user,
			screen.getByRole("combobox", { name: "Filter by role" }),
			"System admins",
		);
		await user.click(await screen.findByRole("button", { name: "Actions for Minh" }));
		await user.click(await screen.findByRole("menuitem", { name: "Change role" }));
		const form = await dialog();
		await choose(user, form.getByRole("combobox", { name: "System role" }), "User");
		await user.click(form.getByRole("button", { name: "Save role" }));

		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
		expect(fakeApi.lastRequest("PATCH /admin/users/user-minh/role")?.body).toEqual({
			systemRole: "USER",
		});
	});

	it("marks the permissions the signed-in admin does not have", async () => {
		fakeApi.on("GET /admin/access/roles", accessRoles);
		fakeApi.on("GET /admin/users", page([]));
		const { user } = await renderApp("/access-control", {
			systemRole: "SYSTEM_ADMIN",
			permissions: [ADMIN_PERMISSIONS.USERS_READ, ADMIN_PERMISSIONS.AI_READ],
		});
		expect(await screen.findByText("No admins with this role.")).toBeInTheDocument();

		await user.click(screen.getByRole("tab", { name: "Roles & permissions" }));

		expect(await screen.findByText("Your role")).toBeInTheDocument();
		expect(screen.getAllByLabelText("You have this permission")).toHaveLength(4);
		expect(screen.getAllByLabelText("You do not have this permission")).toHaveLength(18);
	});

	it("shows failures of both tabs", async () => {
		fakeApi.fail("GET /admin/access/roles", 500, "Roles failed");
		fakeApi.fail("GET /admin/users", 500, "Admins failed");
		const { user } = await renderApp("/access-control");
		expect(await screen.findByText("Admins failed")).toBeInTheDocument();

		await user.click(screen.getByRole("tab", { name: "Roles & permissions" }));
		expect(await screen.findByText("Roles failed")).toBeInTheDocument();
	});
});
