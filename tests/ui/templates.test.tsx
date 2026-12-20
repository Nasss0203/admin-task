import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { fakeApi } from "./support/fake-api";
import {
	draftTemplate,
	hiddenCategory,
	marketplaceTemplate,
	page,
	templatesOverview,
	workCategory,
} from "./support/fixtures";
import { choose, dialog, openRowMenu, renderApp, rowOf } from "./support/render-app";

beforeEach(() => {
	fakeApi.on("GET /admin/templates/overview", templatesOverview);
	fakeApi.on("GET /admin/templates", page([marketplaceTemplate, draftTemplate]));
	fakeApi.on("GET /admin/template-categories", [workCategory, hiddenCategory]);
});

async function openCategories() {
	const view = await renderApp("/templates");
	await view.user.click(await screen.findByRole("tab", { name: "Categories" }));
	await rowOf("Office templates");
	return view;
}

describe("marketplace templates", () => {
	it("shows price, rating and sales of each listing", async () => {
		await renderApp("/templates");

		const paid = within(await rowOf("Sprint planner"));
		expect(paid.getByText("₫200,000")).toBeInTheDocument();
		expect(paid.getByText("9 purchases")).toBeInTheDocument();
		expect(paid.getByText(/4\.5/)).toBeInTheDocument();
		const free = within(await rowOf("Reading list"));
		expect(free.getByText("Free")).toBeInTheDocument();
		expect(free.getByText("Draft")).toBeInTheDocument();
		expect(screen.getByText("5 draft")).toBeInTheDocument();
	});

	it("combines the filters and clears them together", async () => {
		const { user } = await renderApp("/templates");
		await rowOf("Sprint planner");
		await choose(user, screen.getByRole("combobox", { name: "Filter by status" }), "Draft");
		await choose(user, screen.getByRole("combobox", { name: "Filter by price" }), "Free");
		await choose(user, screen.getByRole("combobox", { name: "Filter by category" }), "Work");

		await waitFor(() =>
			expect(fakeApi.lastRequest("GET /admin/templates")?.params).toMatchObject({
				status: "DRAFT",
				offerType: "FREE",
				categoryId: "cat-work",
			}),
		);
		await user.click(screen.getByRole("button", { name: "Clear filters" }));
		expect(
			screen.queryByRole("button", { name: "Clear filters" }),
		).not.toBeInTheDocument();
	});

	it("shows an empty and a failed list", async () => {
		fakeApi.on("GET /admin/templates", page([]));
		const view = await renderApp("/templates");
		expect(await screen.findByText("No templates found.")).toBeInTheDocument();
		view.unmount();

		fakeApi.fail("GET /admin/templates", 500, "Templates service failed");
		await renderApp("/templates");
		expect(await screen.findByText("Templates service failed")).toBeInTheDocument();
	});
});

describe("template categories", () => {
	it("filters the loaded categories", async () => {
		const { user } = await openCategories();
		await choose(
			user,
			screen.getByRole("combobox", { name: "Filter by status" }),
			"Inactive",
		);
		expect(screen.queryByText("Office templates")).not.toBeInTheDocument();
		expect(await rowOf("travel")).toBeInTheDocument();

		await user.type(screen.getByPlaceholderText("Search name or slug..."), "zzz");
		expect(screen.getByText("No categories found.")).toBeInTheDocument();

		await user.click(screen.getByRole("button", { name: "Clear filters" }));
		expect(screen.getByText("2 categories")).toBeInTheDocument();
	});

	it("creates a category without sending blank fields", async () => {
		fakeApi.on("POST /admin/template-categories", workCategory);
		const { user } = await openCategories();
		await user.click(screen.getByRole("button", { name: "New category" }));
		const form = await dialog();

		await user.type(form.getByLabelText("Name"), " Health ");
		await user.type(form.getByLabelText("Sort order"), "0");
		await user.click(form.getByRole("button", { name: "Create" }));

		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
		expect(fakeApi.lastRequest("POST /admin/template-categories")?.body).toEqual({
			name: "Health",
			sort_order: 0,
		});
	});

	it("points at the slug when it is already used", async () => {
		fakeApi.fail("PATCH /admin/template-categories/cat-work", 409, "Slug is taken");
		const { user } = await openCategories();
		await openRowMenu(user, "Work", "Edit");
		const form = await dialog();
		expect(form.getByRole("button", { name: "Save changes" })).toBeDisabled();

		const slug = form.getByLabelText("Slug");
		await user.clear(slug);
		await user.type(slug, "travel");
		await user.click(form.getByRole("button", { name: "Save changes" }));

		expect(await form.findByText("Slug is taken")).toBeInTheDocument();
		expect(slug).toBeInvalid();
		expect(
			fakeApi.lastRequest("PATCH /admin/template-categories/cat-work")?.body,
		).toEqual({ slug: "travel" });
	});

	it("hides a category after confirmation", async () => {
		fakeApi.on("PATCH /admin/template-categories/cat-work/status", {
			...workCategory,
			is_active: false,
		});
		const { user } = await openCategories();
		await openRowMenu(user, "Work", "Deactivate");
		const confirm = await dialog();
		expect(confirm.getByText("Deactivate Work?")).toBeInTheDocument();

		await user.click(confirm.getByRole("button", { name: "Deactivate" }));

		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
		expect(
			fakeApi.lastRequest("PATCH /admin/template-categories/cat-work/status")?.body,
		).toEqual({ is_active: false });
	});

	it("is read-only without create and update permissions", async () => {
		const { user } = await renderApp("/templates", {
			permissions: [
				ADMIN_PERMISSIONS.TEMPLATES_READ,
				ADMIN_PERMISSIONS.TEMPLATE_CATEGORIES_READ,
			],
		});
		await user.click(await screen.findByRole("tab", { name: "Categories" }));
		await rowOf("Office templates");

		expect(screen.queryByRole("button", { name: "New category" })).not.toBeInTheDocument();
		expect(
			screen.queryByRole("button", { name: "Actions for Work" }),
		).not.toBeInTheDocument();
	});
});
