import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { fakeApi } from "./support/fake-api";
import {
	billingOverview,
	page,
	paymentOrder,
	plusPlan,
	plusPlanDetail,
	revenueTrend,
	subscription,
	webhookEvent,
} from "./support/fixtures";
import { choose, currentUrl, dialog, renderApp, rowOf } from "./support/render-app";

beforeEach(() => {
	fakeApi.on("GET /admin/billing/overview", billingOverview);
	fakeApi.on("GET /admin/billing/revenue-trend", revenueTrend);
	fakeApi.on("GET /admin/billing/subscriptions", page([subscription]));
	fakeApi.on("GET /admin/billing/payment-orders", page([paymentOrder]));
	fakeApi.on("GET /admin/billing/webhook-events", page([webhookEvent]));
	fakeApi.on("GET /admin/billing/plans", page([plusPlan]));
	fakeApi.on("GET /admin/billing/plans/plan-plus", plusPlanDetail);
});

describe("billing page", () => {
	it("shows totals, revenue and current subscriptions", async () => {
		await renderApp("/billing");

		expect(await screen.findByText("17")).toBeInTheDocument();
		expect(screen.getByText("2 failed webhook events")).toBeInTheDocument();
		expect(
			await screen.findByText(/₫900,000 from 3 paid orders/),
		).toBeInTheDocument();
		const row = within(await rowOf("Design Studio"));
		expect(row.getByText("ACTIVE")).toBeInTheDocument();
		expect(row.getByText("PAID")).toBeInTheDocument();
	});

	it("offers a retry when the overview cannot be loaded", async () => {
		fakeApi.fail("GET /admin/billing/overview", 500, "Billing service failed");
		const { user } = await renderApp("/billing");
		expect(await screen.findByText("Billing service failed")).toBeInTheDocument();

		fakeApi.on("GET /admin/billing/overview", billingOverview);
		await user.click(screen.getByRole("button", { name: "Try again" }));

		expect(await screen.findByText("17")).toBeInTheDocument();
		expect(screen.queryByText("Billing service failed")).not.toBeInTheDocument();
	});

	it("loads every billing section again on refresh", async () => {
		const { user } = await renderApp("/billing");
		await rowOf("Design Studio");
		const refresh = await screen.findByRole("button", { name: "Refresh data" });
		const before = fakeApi.requests("GET /admin/billing/subscriptions").length;

		await user.click(refresh);

		await waitFor(() =>
			expect(fakeApi.requests("GET /admin/billing/subscriptions")).toHaveLength(
				before + 1,
			),
		);
		expect(fakeApi.requests("GET /admin/billing/overview").length).toBeGreaterThan(1);
	});

	it("filters subscriptions by status and search", async () => {
		const { user } = await renderApp("/billing");
		await rowOf("Design Studio");

		const form = screen
			.getByPlaceholderText("Search workspace, plan or order code...")
			.closest("form");
		const statusFilter = within(form?.parentElement ?? document.body).getAllByRole(
			"combobox",
		)[0];
		await choose(user, statusFilter, "Past due");
		await user.type(
			screen.getByPlaceholderText("Search workspace, plan or order code..."),
			"design{Enter}",
		);

		await waitFor(() =>
			expect(fakeApi.lastRequest("GET /admin/billing/subscriptions")?.params).toEqual(
				expect.objectContaining({ status: "PAST_DUE", search: "design", page: 1 }),
			),
		);
	});

	it("keeps the chosen tab in the address", async () => {
		const { user } = await renderApp("/billing");
		await user.click(await screen.findByRole("tab", { name: "Payment orders" }));

		const row = within(await rowOf("ORD-001"));
		expect(row.getByText("Plan price: ₫120,000")).toBeInTheDocument();
		expect(currentUrl()).toBe("/billing?tab=payment-orders");

		await user.click(screen.getByRole("tab", { name: "Subscriptions" }));
		expect(currentUrl()).toBe("/billing");
	});

	it("separates pending and expired payment orders", async () => {
		fakeApi.on(
			"GET /admin/billing/payment-orders",
			page([
				{
					...paymentOrder,
					id: "order-2",
					orderCode: "ORD-002",
					status: "PENDING",
					paidAt: null,
					expiresAt: paymentOrder.updatedAt,
				},
				{
					...paymentOrder,
					id: "order-3",
					orderCode: "ORD-003",
					status: "EXPIRED",
					paidAt: null,
					expiresAt: paymentOrder.updatedAt,
				},
			]),
		);
		await renderApp("/billing?tab=payment-orders");

		expect(within(await rowOf("ORD-002")).getByText("Expires:")).toBeInTheDocument();
		expect(within(await rowOf("ORD-003")).getByText("Expired:")).toBeInTheDocument();
	});

	it("marks webhook events that match no order", async () => {
		fakeApi.on(
			"GET /admin/billing/webhook-events",
			page([
				webhookEvent,
				{
					...webhookEvent,
					id: "event-2",
					providerEventId: "evt_002",
					status: "IGNORED",
					paymentOrder: null,
					processedAt: null,
				},
			]),
		);
		await renderApp("/billing?tab=webhook-events");

		expect(within(await rowOf("evt_001")).getByText("ORD-001")).toBeInTheDocument();
		const unlinked = within(await rowOf("evt_002"));
		expect(unlinked.getByText("No matching payment order")).toBeInTheDocument();
		expect(unlinked.getByText("IGNORED")).toBeInTheDocument();
	});

	it.each([
		["subscriptions", "subscriptions", "No subscriptions found."],
		["payment-orders", "payment-orders", "No payment orders found."],
		["webhook-events", "webhook-events", "No webhook events found."],
		["plans", "plans", "No plans found."],
	] as const)("shows an empty %s tab", async (tab, resource, message) => {
		fakeApi.on(`GET /admin/billing/${resource}`, page([]));
		await renderApp(`/billing?tab=${tab}`);

		expect(await screen.findByText(message)).toBeInTheDocument();
	});

	it.each(["subscriptions", "payment-orders", "webhook-events", "plans"] as const)(
		"shows the server reason when the %s tab fails",
		async (tab) => {
			fakeApi.fail(`GET /admin/billing/${tab}`, 500, `Cannot read ${tab}`);
			await renderApp(`/billing?tab=${tab}`);

			expect(await screen.findByText(`Cannot read ${tab}`)).toBeInTheDocument();
		},
	);
});

describe("plan management", () => {
	async function openPlan() {
		const view = await renderApp("/billing?tab=plans");
		const row = within(await rowOf("For small teams"));
		expect(row.getByText(/₫100,000/)).toBeInTheDocument();
		await view.user.click(row.getByRole("button", { name: /Manage/ }));
		const form = await dialog();
		await form.findByLabelText("Plan name");
		return { ...view, form };
	}

	it("sends only the changed fields", async () => {
		fakeApi.on("PATCH /admin/billing/plans/plan-plus", plusPlanDetail);
		const { user, form } = await openPlan();
		const name = form.getByLabelText("Plan name");
		const members = form.getByDisplayValue("10");

		await user.clear(name);
		await user.type(name, "Plus 2027");
		await user.clear(members);
		await user.type(members, "25");
		await user.click(form.getByRole("button", { name: "Save changes" }));

		await waitFor(() =>
			expect(fakeApi.lastRequest("PATCH /admin/billing/plans/plan-plus")?.body).toEqual(
				expect.objectContaining({
					name: "Plus 2027",
					features: expect.arrayContaining([
						{ featureId: "feature-members", value: 25 },
					]),
				}),
			),
		);
	});

	it("blocks an empty name and an empty limit", async () => {
		const { user, form } = await openPlan();
		const name = form.getByLabelText("Plan name");
		await user.clear(name);
		await user.click(form.getByRole("button", { name: "Save changes" }));
		expect(await form.findByText("Plan name is required.")).toBeInTheDocument();

		await user.type(name, "Plus");
		const members = form.getByDisplayValue("10");
		await user.clear(members);
		await user.click(form.getByRole("button", { name: "Save changes" }));

		expect(
			await form.findByText("Maximum members must be a non-negative whole number."),
		).toBeInTheDocument();
		expect(fakeApi.requests("PATCH /admin/billing/plans/plan-plus")).toHaveLength(0);
	});

	it("updates prices with the yearly discount in basis points", async () => {
		fakeApi.on("PUT /admin/billing/plans/plan-plus/pricing", plusPlanDetail);
		const { user, form } = await openPlan();
		const monthly = form.getByLabelText("Monthly price (₫)");
		const discount = form.getByLabelText("12-month discount (%)");

		await user.clear(monthly);
		await user.type(monthly, "150000");
		await user.clear(discount);
		await user.type(discount, "12.5");
		await user.click(form.getByRole("button", { name: "Update prices" }));

		await waitFor(() =>
			expect(
				fakeApi.lastRequest("PUT /admin/billing/plans/plan-plus/pricing")?.body,
			).toEqual({
				monthlyPriceId: "price-m",
				yearlyPriceId: "price-y",
				monthlyAmount: 150_000,
				yearlyDiscountBps: 1_250,
			}),
		);
	});

	it("rejects a price that is not a multiple of 1,000", async () => {
		const { user, form } = await openPlan();
		const monthly = form.getByLabelText("Monthly price (₫)");
		await user.clear(monthly);
		await user.type(monthly, "1500");

		const update = form.getByRole("button", { name: "Update prices" });
		if (!update.hasAttribute("disabled")) await user.click(update);

		expect(await form.findByText(/Monthly price must be from/)).toBeInTheDocument();
		expect(
			fakeApi.requests("PUT /admin/billing/plans/plan-plus/pricing"),
		).toHaveLength(0);
	});

	it("locks the prices of the Free plan", async () => {
		const free = { ...plusPlan, code: "FREE", name: "Free", prices: [] };
		fakeApi.on("GET /admin/billing/plans", page([free]));
		fakeApi.on("GET /admin/billing/plans/plan-plus", { ...free, features: [] });
		const { user } = await renderApp("/billing?tab=plans");
		await user.click(
			within(await rowOf("For small teams")).getByRole("button", { name: /Manage/ }),
		);

		expect(
			await screen.findByText("The Free plan has no price to edit."),
		).toBeInTheDocument();
	});

	it("reports a plan that cannot be loaded", async () => {
		fakeApi.fail("GET /admin/billing/plans/plan-plus", 500, "Plan is unavailable");
		const { user } = await renderApp("/billing?tab=plans");
		await user.click(
			within(await rowOf("For small teams")).getByRole("button", { name: /Manage/ }),
		);

		expect(await screen.findByText("Plan is unavailable")).toBeInTheDocument();
	});
});
