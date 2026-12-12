import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { fakeApi } from "./support/fake-api";
import { choose, renderApp } from "./support/render-app";
import { dashboardOverview } from "./support/fixtures";

describe("dashboard", () => {
	it("shows platform totals and the growth summary", async () => {
		await renderApp("/");

		expect((await screen.findAllByText("1,250")).length).toBeGreaterThan(0);
		expect(screen.getByText("41 teamspaces inside")).toBeInTheDocument();
		expect(screen.getAllByText("5 GB").length).toBeGreaterThan(0);
		expect(await screen.findByText(/12 new users · 3 new workspaces/)).toBeInTheDocument();
	});

	it("does not divide by zero on an empty platform", async () => {
		fakeApi.on("GET /admin/dashboard/overview", {
			totalUsers: 0,
			activeUsers: 0,
			inactiveUsers: 0,
			totalWorkspaces: 0,
			archivedWorkspaces: 0,
			totalTeamspaces: 0,
			totalPages: 0,
			totalAttachments: 0,
			storageBytes: 0,
		});
		const { container } = await renderApp("/");

		expect(await screen.findByText("0 files uploaded")).toBeInTheDocument();
		expect(container).not.toHaveTextContent(/NaN|Infinity/);
	});

	it("asks the server for the chosen period", async () => {
		const { user } = await renderApp("/");

		await choose(
			user,
			await screen.findByRole("combobox", { name: "Period" }),
			"Last 7 days",
		);

		expect(
			await screen.findByRole("img", { name: "Platform growth, last 7 days (UTC)" }),
		).toBeInTheDocument();
		expect(fakeApi.lastRequest("GET /admin/dashboard/trends")?.params).toEqual({
			days: 7,
		});
	});

	it("explains a failed load and recovers after retry", async () => {
		fakeApi.fail("GET /admin/dashboard/overview", 500, "Database is down");
		const { user } = await renderApp("/");
		expect(await screen.findByText("Unable to load dashboard")).toBeInTheDocument();

		fakeApi.on("GET /admin/dashboard/overview", dashboardOverview);
		await user.click(screen.getByRole("button", { name: "Try again" }));

		expect(await screen.findByText("41 teamspaces inside")).toBeInTheDocument();
		expect(screen.queryByText("Unable to load dashboard")).not.toBeInTheDocument();
	});
});
