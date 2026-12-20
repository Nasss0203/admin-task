import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { fakeApi } from "./support/fake-api";
import { livePage, moderatedSite, page, site, trashedPage } from "./support/fixtures";
import { choose, currentUrl, dialog, renderApp, rowOf } from "./support/render-app";

beforeEach(() => {
	fakeApi.on("GET /admin/published-sites/overview", {
		sites: 64,
		active: 60,
		disabled: 4,
		publicPages: 210,
	});
	fakeApi.on("GET /admin/published-sites", page([site, moderatedSite]));
	fakeApi.on("GET /admin/published-sites/site-1", {
		site,
		pages: [livePage, trashedPage],
	});
	fakeApi.on("GET /admin/published-sites/site-2", { site: moderatedSite, pages: [] });
});

describe("published sites", () => {
	it("is closed without the permission", async () => {
		await renderApp("/published-sites", { permissions: [ADMIN_PERMISSIONS.USERS_READ] });

		expect(
			await screen.findByText("You don't have permission to view published sites."),
		).toBeInTheDocument();
		expect(fakeApi.requests("GET /admin/published-sites")).toHaveLength(0);
	});

	it("lists sites with their state and opens one", async () => {
		const { user } = await renderApp("/published-sites");
		expect(await screen.findByText("210")).toBeInTheDocument();
		expect(within(await rowOf("spam-site")).getByText("Removed by admin")).toBeInTheDocument();

		await user.click(await rowOf("lan-docs"));

		expect(await screen.findByText("Published pages")).toBeInTheDocument();
		expect(currentUrl()).toBe("/published-sites/site-1");
	});

	it("filters on the server and clears the filters", async () => {
		const { user } = await renderApp("/published-sites");
		await rowOf("lan-docs");
		await user.type(
			screen.getByPlaceholderText("Search site, page or creator..."),
			"docs{Enter}",
		);
		await choose(
			user,
			screen.getByRole("combobox", { name: "Filter by status" }),
			"Removed by admin",
		);

		await waitFor(() =>
			expect(fakeApi.lastRequest("GET /admin/published-sites")?.params).toMatchObject({
				search: "docs",
				status: "MODERATED",
			}),
		);
		await user.click(screen.getByRole("button", { name: "Clear filters" }));
		expect(screen.getByPlaceholderText("Search site, page or creator...")).toHaveValue("");
	});

	it("shows an empty and a failed list", async () => {
		fakeApi.on("GET /admin/published-sites", page([]));
		const view = await renderApp("/published-sites");
		expect(await screen.findByText("No sites found.")).toBeInTheDocument();
		view.unmount();

		fakeApi.fail("GET /admin/published-sites", 500, "Sites service failed");
		await renderApp("/published-sites");
		expect(await screen.findByText("Sites service failed")).toBeInTheDocument();
	});
});

describe("site details", () => {
	it("says why a page is not live", async () => {
		await renderApp("/published-sites/site-1");

		const row = within(await rowOf("Old policy"));
		expect(row.getByText("Not live")).toBeInTheDocument();
		expect(row.getByText("Page in trash")).toBeInTheDocument();
		expect(screen.getByText("1 / 2")).toBeInTheDocument();
	});

	it("removes a site only with a reason", async () => {
		fakeApi.on("POST /admin/published-sites/site-1/disable", {
			id: "site-1",
			disabledAt: null,
			moderation: null,
		});
		const { user } = await renderApp("/published-sites/site-1");
		await user.click(await screen.findByRole("button", { name: "Remove site" }));
		const form = await dialog();
		const submit = form.getByRole("button", { name: "Remove site" });
		expect(submit).toBeDisabled();

		await user.type(form.getByLabelText("Reason"), "  Phishing page ");
		await user.click(submit);

		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
		expect(
			fakeApi.lastRequest("POST /admin/published-sites/site-1/disable")?.body,
		).toEqual({ reason: "Phishing page" });
	});

	it("lifts a removal and reports a failure", async () => {
		fakeApi.fail("POST /admin/published-sites/site-2/restore", 409, "Site was deleted");
		const { user } = await renderApp("/published-sites/site-2");
		expect(await screen.findByText("Spam links")).toBeInTheDocument();

		await user.click(screen.getByRole("button", { name: "Lift removal" }));

		expect(await screen.findByText("Site was deleted")).toBeInTheDocument();
	});

	it("hides moderation from admins who cannot moderate", async () => {
		await renderApp("/published-sites/site-1", {
			permissions: [ADMIN_PERMISSIONS.SITES_READ],
		});

		expect(await screen.findByText("Published pages")).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "Remove site" })).not.toBeInTheDocument();
	});

	it("explains a wrong link", async () => {
		fakeApi.fail("GET /admin/published-sites/unknown", 404, "Site not found");
		await renderApp("/published-sites/unknown");

		expect(await screen.findByText("The link may be wrong.")).toBeInTheDocument();
	});
});
