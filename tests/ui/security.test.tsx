import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { fakeApi } from "./support/fake-api";
import {
	activity,
	adminAction,
	ipHistoryItem,
	lanDetail,
	loginAttempt,
	page,
	session,
} from "./support/fixtures";
import { choose, currentUrl, dialog, renderApp, rowOf } from "./support/render-app";

const RANGE = { from: "2026-11-12T00:00:00.000Z", to: "2026-12-12T00:00:00.000Z" };
const SINCE = { since: "2026-11-12T00:00:00.000Z" };

beforeEach(() => {
	fakeApi.on("GET /admin/activities", { ...page([activity]), ...RANGE });
	fakeApi.on("GET /admin/sessions/overview", {
		activeSessions: 33,
		usersWithSessions: 21,
		adminSessions: 2,
	});
	fakeApi.on("GET /admin/sessions", page([session]));
	fakeApi.on("GET /admin/login-attempts", { ...page([loginAttempt]), ...SINCE });
	fakeApi.on("GET /admin/audit/actions", { ...page([adminAction]), ...RANGE });
});

describe("audit and security", () => {
	it("is closed without the audit permission", async () => {
		await renderApp("/security", { permissions: [ADMIN_PERMISSIONS.USERS_READ] });

		expect(
			await screen.findByText("You don't have permission to view audit and security data."),
		).toBeInTheDocument();
		expect(fakeApi.requests("GET /admin/activities")).toHaveLength(0);
	});

	it("filters user activity by object", async () => {
		const { user } = await renderApp("/security");
		expect(
			within(await rowOf("Logo guideline")).getByText("Design Studio"),
		).toBeInTheDocument();

		await choose(
			user,
			screen.getByRole("combobox", { name: "Filter by object" }),
			"Comment",
		);

		await waitFor(() =>
			expect(fakeApi.lastRequest("GET /admin/activities")?.params).toMatchObject({
				entityType: "COMMENT",
				page: 1,
			}),
		);
	});

	it("names activity of the system and of a deleted workspace", async () => {
		fakeApi.on("GET /admin/activities", {
			...page([
				{
					...activity,
					isSystem: true,
					actor: null,
					workspace: { id: "ws-gone", name: null },
					page: { id: "page-x", title: null },
				},
			]),
			...RANGE,
		});
		await renderApp("/security");

		const row = within(await rowOf("Deleted workspace"));
		expect(row.getByText("System")).toBeInTheDocument();
		expect(row.getByText("Untitled")).toBeInTheDocument();
	});

	it("revokes one session", async () => {
		fakeApi.on("POST /admin/sessions/session-1/revoke", {
			id: "session-1",
			userId: session.user.id,
			revokedAt: session.lastActiveAt,
		});
		const { user } = await renderApp("/security?tab=sessions");
		expect(await screen.findByText("33")).toBeInTheDocument();
		const row = within(await rowOf("203.0.113.7"));
		expect(row.getByText("Chrome · Windows")).toBeInTheDocument();

		await user.click(row.getByRole("button", { name: "Revoke" }));
		const confirm = await dialog();
		expect(confirm.getByText(/Lan can no longer refresh/)).toBeInTheDocument();
		await user.click(confirm.getByRole("button", { name: "Revoke session" }));

		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
		expect(fakeApi.requests("POST /admin/sessions/session-1/revoke")).toHaveLength(1);
	});

	it("does not offer revoking without the permission", async () => {
		await renderApp("/security?tab=sessions", {
			permissions: [ADMIN_PERMISSIONS.AUDIT_READ],
		});

		const row = within(await rowOf("203.0.113.7"));
		expect(row.queryByRole("button", { name: "Revoke" })).not.toBeInTheDocument();
	});

	it("explains failed sign-ins and filters by result", async () => {
		const { user } = await renderApp("/security?tab=sign-ins");
		const row = within(await rowOf("203.0.113.9"));
		expect(row.getByText(/Wrong password/)).toBeInTheDocument();

		await choose(
			user,
			screen.getByRole("combobox", { name: "Filter by result" }),
			"Succeeded",
		);

		await waitFor(() =>
			expect(fakeApi.lastRequest("GET /admin/login-attempts")?.params).toMatchObject({
				result: "SUCCESS",
			}),
		);
	});

	it("shows what an admin changed and filters by action", async () => {
		const { user } = await renderApp("/security?tab=admin-actions");
		const row = within(await rowOf("User role changed"));
		expect(row.getByText("systemRole: USER → SYSTEM_ADMIN")).toBeInTheDocument();

		await choose(
			user,
			screen.getByRole("combobox", { name: "Filter by action" }),
			"Job retried",
		);

		await waitFor(() =>
			expect(fakeApi.lastRequest("GET /admin/audit/actions")?.params).toMatchObject({
				action: "JOB_RETRIED",
			}),
		);
	});

	it.each([
		["activity", "activities", "No activity in this period."],
		["sessions", "sessions", "No open sessions."],
		["sign-ins", "login-attempts", "No sign-in attempts in this period."],
		["admin-actions", "audit/actions", "No admin actions in this period."],
	] as const)("shows an empty and a failed %s tab", async (tab, resource, empty) => {
		fakeApi.on(`GET /admin/${resource}`, { ...page([]), ...RANGE, ...SINCE });
		const view = await renderApp(`/security?tab=${tab}`);
		expect(await screen.findByText(empty)).toBeInTheDocument();
		view.unmount();

		fakeApi.fail(`GET /admin/${resource}`, 500, `Cannot read ${tab}`);
		await renderApp(`/security?tab=${tab}`);
		expect(await screen.findByText(`Cannot read ${tab}`)).toBeInTheDocument();
	});

	it("keeps the chosen tab in the address", async () => {
		const { user } = await renderApp("/security");

		await user.click(await screen.findByRole("tab", { name: "Sign-ins" }));

		expect(await screen.findByText("Sign-in attempts")).toBeInTheDocument();
		expect(currentUrl()).toBe("/security?tab=sign-ins");
	});
});

describe("user security page", () => {
	it("signs the user out of every device", async () => {
		fakeApi.on("GET /admin/users/user-lan", lanDetail);
		fakeApi.on("GET /admin/users/user-lan/login-attempts", {
			...page([loginAttempt]),
			...SINCE,
		});
		fakeApi.on("GET /admin/users/user-lan/ip-history", {
			userId: "user-lan",
			...SINCE,
			items: [ipHistoryItem],
		});
		fakeApi.on("POST /admin/users/user-lan/sessions/revoke", {
			userId: "user-lan",
			revoked: 1,
		});
		const { user } = await renderApp("/security/users/user-lan");
		expect(await screen.findByText("IP history")).toBeInTheDocument();
		expect(await screen.findByText("21")).toBeInTheDocument();

		await user.click(await screen.findByRole("button", { name: "Sign out all" }));
		const confirm = await dialog();
		await user.click(confirm.getByRole("button", { name: "Sign out all" }));

		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
		expect(
			fakeApi.requests("POST /admin/users/user-lan/sessions/revoke"),
		).toHaveLength(1);
	});

	it("explains a wrong link", async () => {
		fakeApi.fail("GET /admin/users/unknown", 404, "User not found");
		await renderApp("/security/users/unknown");

		expect(await screen.findByText("The link may be wrong.")).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
	});
});
