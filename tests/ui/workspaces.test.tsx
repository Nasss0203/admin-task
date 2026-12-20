import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { fakeApi } from "./support/fake-api";
import {
	designWorkspace,
	designWorkspaceDetail,
	page,
	trashedWorkspace,
	workspaceMember,
	workspacePage,
	workspaceTeamspace,
	workspaceUsage,
} from "./support/fixtures";
import { choose, currentUrl, renderApp, rowOf } from "./support/render-app";

const DETAIL = "/admin/workspaces/ws-design";

function mockDetail() {
	fakeApi.on(`GET ${DETAIL}`, designWorkspaceDetail);
	fakeApi.on(`GET ${DETAIL}/usage`, workspaceUsage);
	fakeApi.on(`GET ${DETAIL}/members`, page([workspaceMember]));
	fakeApi.on(`GET ${DETAIL}/teamspaces`, page([workspaceTeamspace]));
	fakeApi.on(`GET ${DETAIL}/pages`, page([workspacePage]));
}

beforeEach(() => {
	fakeApi.on("GET /admin/workspaces", page([designWorkspace, trashedWorkspace]));
});

describe("workspaces table", () => {
	it("counts active workspaces without the archived ones", async () => {
		await renderApp("/workspaces");

		expect(await screen.findByText("300")).toBeInTheDocument();
		expect(within(await rowOf("Old Project")).getByText("In trash")).toBeInTheDocument();
	});

	it("filters by status and search on the server", async () => {
		const { user } = await renderApp("/workspaces");
		await rowOf("Design Studio");

		await choose(
			user,
			screen.getByRole("combobox", { name: "Filter by status" }),
			"In trash",
		);
		await user.type(
			screen.getByPlaceholderText("Search name, slug or owner..."),
			"old{Enter}",
		);

		await waitFor(() =>
			expect(fakeApi.lastRequest("GET /admin/workspaces")?.params).toMatchObject({
				status: "TRASHED",
				search: "old",
			}),
		);
	});

	it("opens the workspace when its row is clicked", async () => {
		mockDetail();
		const { user } = await renderApp("/workspaces");

		await user.click(await rowOf("Design Studio"));

		expect(
			await screen.findByRole("link", { name: "All workspaces" }),
		).toBeInTheDocument();
		expect(currentUrl()).toBe("/workspaces/ws-design");
	});

	it("shows the failure instead of an empty table", async () => {
		fakeApi.fail("GET /admin/workspaces", 500, "Workspaces service failed");
		await renderApp("/workspaces");

		expect(await screen.findByText("Workspaces service failed")).toBeInTheDocument();
	});
});

describe("workspace details", () => {
	it("shows owner and plan usage", async () => {
		mockDetail();
		await renderApp("/workspaces/ws-design");

		expect(
			await screen.findByText(/Owner Lan \(lan@example\.test\)/),
		).toBeInTheDocument();
		expect(await screen.findByText("Plus")).toBeInTheDocument();
		expect(
			screen.getByRole("progressbar", { name: "Teamspaces used of plan limit" }),
		).toBeInTheDocument();
		expect(screen.getByText(/Public pages allowed/)).toBeInTheDocument();
		expect(screen.getByText("512.0 MB")).toBeInTheDocument();
	});

	it("switches between members, teamspaces and pages", async () => {
		mockDetail();
		const { user } = await renderApp("/workspaces/ws-design");
		expect(
			within(await rowOf("lan@example.test")).getByText("Owner"),
		).toBeInTheDocument();

		await user.click(screen.getByRole("tab", { name: "Teamspaces (2)" }));
		expect(within(await rowOf("Brand")).getByText("Private")).toBeInTheDocument();

		await user.click(screen.getByRole("tab", { name: "Pages" }));
		expect(
			within(await rowOf("Logo guideline")).getByText("Sub-page"),
		).toBeInTheDocument();

		await choose(
			user,
			screen.getByRole("combobox", { name: "Filter by teamspace" }),
			"Brand",
		);
		await waitFor(() =>
			expect(fakeApi.lastRequest(`GET ${DETAIL}/pages`)?.params).toMatchObject({
				teamspaceId: "ts-brand",
			}),
		);
	});

	it("says who moved the workspace to trash", async () => {
		mockDetail();
		fakeApi.on(`GET ${DETAIL}`, {
			...designWorkspaceDetail,
			deletedAt: trashedWorkspace.deletedAt,
			deletedBy: designWorkspaceDetail.owner,
		});
		await renderApp("/workspaces/ws-design");

		expect(await screen.findByText(/In trash since .* by Lan/)).toBeInTheDocument();
	});

	it("explains a wrong link", async () => {
		mockDetail();
		fakeApi.fail(`GET ${DETAIL}`, 404, "Workspace not found");
		await renderApp("/workspaces/ws-design");

		expect(await screen.findByText("The link may be wrong.")).toBeInTheDocument();
	});

	it("keeps the page usable when usage cannot be loaded", async () => {
		mockDetail();
		fakeApi.fail(`GET ${DETAIL}/usage`, 500, "Usage service failed");
		await renderApp("/workspaces/ws-design");

		expect(await screen.findByText("Usage service failed")).toBeInTheDocument();
		expect(await rowOf("lan@example.test")).toBeInTheDocument();
	});
});
