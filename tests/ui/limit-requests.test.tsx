import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { fakeApi } from "./support/fake-api";
import { limitRequest } from "./support/fixtures";
import { choose, dialog, renderApp, rowOf } from "./support/render-app";

const REQUEST = "/admin/limit-requests/limit-1";

describe("limit requests", () => {
	it("says when nothing waits for review", async () => {
		await renderApp("/requests");

		expect(
			await screen.findByText("No requests waiting for review."),
		).toBeInTheDocument();
	});

	it("approves the requested amount", async () => {
		fakeApi.on("GET /admin/limit-requests", [limitRequest]);
		fakeApi.on(`POST ${REQUEST}/approve`, { ...limitRequest, status: "APPROVED" });
		const { user } = await renderApp("/requests");
		const row = within(await rowOf("Design Studio"));
		expect(row.getByText("We are hiring")).toBeInTheDocument();

		await user.click(row.getByRole("button", { name: /Approve/ }));
		const form = await dialog();
		await user.click(form.getByRole("button", { name: "Approve" }));

		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
		expect(fakeApi.lastRequest(`POST ${REQUEST}/approve`)?.body).toEqual({
			grantedAmount: 500,
		});
	});

	it("approves a different amount and shows a refusal from the server", async () => {
		fakeApi.on("GET /admin/limit-requests", [limitRequest]);
		fakeApi.fail(`POST ${REQUEST}/approve`, 400, "Amount must exceed the plan limit");
		const { user } = await renderApp("/requests");
		await user.click(
			within(await rowOf("Design Studio")).getByRole("button", { name: /Approve/ }),
		);
		const form = await dialog();

		await user.click(form.getByText("Grant a different amount"));
		const amount = await form.findByLabelText("Granted amount");
		await user.clear(amount);
		await user.type(amount, "300");
		await user.click(form.getByRole("button", { name: "Approve" }));

		expect(
			await form.findByText("Amount must exceed the plan limit"),
		).toBeInTheDocument();
		expect(fakeApi.lastRequest(`POST ${REQUEST}/approve`)?.body).toEqual({
			grantedAmount: 300,
		});
	});

	it("needs a written reason to reject", async () => {
		fakeApi.on("GET /admin/limit-requests", [limitRequest]);
		fakeApi.on(`POST ${REQUEST}/reject`, { ...limitRequest, status: "REJECTED" });
		const { user } = await renderApp("/requests");
		await user.click(
			within(await rowOf("Design Studio")).getByRole("button", { name: /Reject/ }),
		);
		const form = await dialog();
		const submit = form.getByRole("button", { name: "Reject" });
		expect(submit).toBeDisabled();

		await user.click(form.getByText("Other"));
		const reason = await form.findByLabelText("Your reason");
		await user.type(reason, "no");
		expect(submit).toBeDisabled();
		await user.type(reason, "t enough detail");
		await user.click(submit);

		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
		expect(fakeApi.lastRequest(`POST ${REQUEST}/reject`)?.body).toEqual({
			reason: "not enough detail",
		});
	});

	it("revokes an approved limit with a preset reason", async () => {
		fakeApi.on("GET /admin/limit-requests", [
			{
				...limitRequest,
				status: "APPROVED",
				grantedAmount: 400,
				reviewedAt: limitRequest.createdAt,
			},
		]);
		fakeApi.on(`POST ${REQUEST}/revoke`, { ...limitRequest, status: "REVOKED" });
		const { user } = await renderApp("/requests");
		await choose(
			user,
			await screen.findByRole("combobox", { name: "Filter by status" }),
			"Approved",
		);
		const row = within(await rowOf("Design Studio"));
		expect(await row.findByText("Granted 400")).toBeInTheDocument();

		await user.click(row.getByRole("button", { name: /Revoke/ }));
		const form = await dialog();
		await user.click(form.getByText("Granted by mistake"));
		await user.click(form.getByRole("button", { name: "Revoke" }));

		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
		expect(fakeApi.lastRequest(`POST ${REQUEST}/revoke`)?.body).toEqual({
			reason: "Granted by mistake",
		});
	});

	it("is read-only for a system admin", async () => {
		fakeApi.on("GET /admin/limit-requests", [limitRequest]);
		await renderApp("/requests", { systemRole: "SYSTEM_ADMIN" });

		const row = within(await rowOf("Design Studio"));
		expect(row.queryByRole("button", { name: /Approve/ })).not.toBeInTheDocument();
		expect(row.queryByRole("button", { name: /Reject/ })).not.toBeInTheDocument();
	});

	it("offers a retry after a failed load", async () => {
		fakeApi.fail("GET /admin/limit-requests", 500, "Requests service failed");
		const { user } = await renderApp("/requests");
		expect(await screen.findByText("Requests service failed")).toBeInTheDocument();

		fakeApi.on("GET /admin/limit-requests", [limitRequest]);
		await user.click(screen.getByRole("button", { name: "Try again" }));

		expect(await rowOf("Design Studio")).toBeInTheDocument();
	});
});
