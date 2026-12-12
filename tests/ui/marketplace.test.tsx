import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { fakeApi } from "./support/fake-api";
import {
	commission,
	page,
	reconciliation,
	sale,
	salesOverview,
	salesTrend,
} from "./support/fixtures";
import { dialog, renderApp, rowOf } from "./support/render-app";

const RESOLVE = "POST /admin/marketplace/purchases/purchase-1/reconciliation";

beforeEach(() => {
	fakeApi.on("GET /admin/marketplace/sales/overview", salesOverview);
	fakeApi.on("GET /admin/marketplace/sales/trend", salesTrend);
	fakeApi.on("GET /admin/marketplace/sales", page([sale]));
	fakeApi.on("GET /admin/marketplace/purchases", page([]));
	fakeApi.on("GET /admin/marketplace/commission-rate", commission);
});

describe("marketplace page", () => {
	it("opens on sales when nothing needs reconciliation", async () => {
		await renderApp("/marketplace");

		const row = within(await rowOf("TPL-001"));
		expect(row.getByText("Sprint planner")).toBeInTheDocument();
		expect(row.getByText(/₫180,000/)).toBeInTheDocument();
		expect(await screen.findByText(/from 2 paid orders/)).toBeInTheDocument();
	});

	it("opens on reconciliation when a purchase is waiting", async () => {
		fakeApi.on("GET /admin/marketplace/purchases", page([reconciliation]));
		await renderApp("/marketplace");

		expect(
			within(await rowOf("TPL-009")).getByText("Needs review"),
		).toBeInTheDocument();
	});

	it("shows failures of the sales table and the totals separately", async () => {
		fakeApi.fail("GET /admin/marketplace/sales", 500, "Sales list failed");
		fakeApi.fail("GET /admin/marketplace/sales/overview", 500, "Sales totals failed");
		await renderApp("/marketplace?tab=sales");

		expect(await screen.findByText("Sales list failed")).toBeInTheDocument();
		expect(await screen.findByText("Sales totals failed")).toBeInTheDocument();
	});
});

describe("reconciliation", () => {
	it("grants access after confirmation", async () => {
		fakeApi.on("GET /admin/marketplace/purchases", page([reconciliation]));
		fakeApi.on(RESOLVE, { purchaseId: "purchase-1", status: "PAID", entitlementId: "e" });
		const { user } = await renderApp("/marketplace?tab=reconcile");
		const row = within(await rowOf("TPL-009"));

		await user.click(row.getByRole("button", { name: "Grant access" }));
		const confirm = await dialog();
		expect(confirm.getByText(/gets paid access to "Sprint planner"/)).toBeInTheDocument();
		await user.click(confirm.getByRole("button", { name: "Grant access" }));

		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
		expect(fakeApi.lastRequest(RESOLVE)?.body).toEqual({ resolution: "GRANT" });
	});

	it("only allows a refund when the buyer already owns the template", async () => {
		fakeApi.on(
			"GET /admin/marketplace/purchases",
			page([{ ...reconciliation, buyerOwnsTemplate: true }]),
		);
		fakeApi.fail(RESOLVE, 409, "Purchase was already resolved");
		const { user } = await renderApp("/marketplace?tab=reconcile");
		const row = within(await rowOf("TPL-009"));
		expect(row.getByRole("button", { name: "Grant access" })).toBeDisabled();
		expect(row.getByText("Already owns this template")).toBeInTheDocument();

		await user.click(row.getByRole("button", { name: "Mark refunded" }));
		const confirm = await dialog();
		await user.click(confirm.getByRole("button", { name: "Mark refunded" }));

		expect(await confirm.findByText("Purchase was already resolved")).toBeInTheDocument();
		expect(fakeApi.lastRequest(RESOLVE)?.body).toEqual({ resolution: "REFUND" });
	});
});

describe("commission rate", () => {
	it("saves the new rate in basis points after confirmation", async () => {
		fakeApi.on("PUT /admin/marketplace/commission-rate", { ...commission, rateBps: 750 });
		const { user } = await renderApp("/marketplace?tab=commission");

		await user.type(await screen.findByLabelText("New rate (%)"), "7.5");
		await user.click(screen.getByRole("button", { name: "Update" }));
		const confirm = await dialog();
		expect(confirm.getByText(/10% → 7\.5%/)).toBeInTheDocument();
		await user.click(confirm.getByRole("button", { name: "Confirm" }));

		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
		expect(fakeApi.lastRequest("PUT /admin/marketplace/commission-rate")?.body).toEqual({
			rateBps: 750,
		});
	});

	it("does not accept a rate above 100%", async () => {
		const { user } = await renderApp("/marketplace?tab=commission");

		await user.type(await screen.findByLabelText("New rate (%)"), "101");

		expect(
			await screen.findByText("Enter a number from 0 to 100 with at most two decimals."),
		).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Update" })).toBeDisabled();
	});

	it("says when the rate was never changed", async () => {
		fakeApi.on("GET /admin/marketplace/commission-rate", { rateBps: 1_000, history: [] });
		await renderApp("/marketplace?tab=commission");

		expect(
			await screen.findByText("Platform default · never changed"),
		).toBeInTheDocument();
		expect(screen.getByText("No changes yet.")).toBeInTheDocument();
	});
});
