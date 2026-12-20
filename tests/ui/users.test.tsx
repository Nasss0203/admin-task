import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { fakeApi } from "./support/fake-api";
import {
	lan,
	lanDetail,
	lanWorkspaces,
	lockedMinh,
	page,
	rootAsUser,
} from "./support/fixtures";
import { choose, dialog, openRowMenu, renderApp, rowOf } from "./support/render-app";

beforeEach(() => {
	fakeApi.on("GET /admin/users", page([lan, lockedMinh, rootAsUser]));
});

describe("users table", () => {
	it("shows role, status and unverified email of each account", async () => {
		await renderApp("/users");

		const minh = within(await rowOf("minh@example.test"));
		expect(minh.getByText("System admin")).toBeInTheDocument();
		expect(minh.getByText("Locked")).toBeInTheDocument();
		expect(minh.getByText("Unverified")).toBeInTheDocument();
		expect(screen.getByText("12 in the last 7 days")).toBeInTheDocument();
	});

	it("searches and filters on the server, then clears everything", async () => {
		const { user } = await renderApp("/users");
		await rowOf("lan@example.test");

		await user.type(
			screen.getByPlaceholderText("Search email or username..."),
			" lan {Enter}",
		);
		await choose(user, screen.getByRole("combobox", { name: "Filter by status" }), "Locked");
		await choose(
			user,
			screen.getByRole("combobox", { name: "Filter by role" }),
			"Super admin",
		);

		await waitFor(() =>
			expect(fakeApi.lastRequest("GET /admin/users")?.params).toMatchObject({
				page: 1,
				search: "lan",
				isActive: false,
				systemRole: "SUPER_ADMIN",
			}),
		);

		await user.click(screen.getByRole("button", { name: "Clear filters" }));
		await waitFor(() =>
			expect(
				screen.queryByRole("button", { name: "Clear filters" }),
			).not.toBeInTheDocument(),
		);
		expect(screen.getByPlaceholderText("Search email or username...")).toHaveValue("");
	});

	it("loads the next page", async () => {
		fakeApi.on("GET /admin/users", page([lan], { total: 25, totalPages: 3 }));
		const { user } = await renderApp("/users");
		await rowOf("lan@example.test");

		await user.click(screen.getByRole("button", { name: /Next/ }));

		await waitFor(() =>
			expect(fakeApi.lastRequest("GET /admin/users")?.params).toMatchObject({ page: 2 }),
		);
	});

	it("tells an empty result apart from a failed one", async () => {
		fakeApi.on("GET /admin/users", page([]));
		const view = await renderApp("/users");
		expect(await screen.findByText("No users found.")).toBeInTheDocument();
		view.unmount();

		fakeApi.fail("GET /admin/users", 500, "Users service failed");
		await renderApp("/users");
		expect(await screen.findByText("Users service failed")).toBeInTheDocument();
		expect(screen.queryByText("No users found.")).not.toBeInTheDocument();
	});
});

describe("user actions", () => {
	it("does not offer role or status changes on the admin's own account", async () => {
		const { user } = await renderApp("/users");
		await user.click(
			await screen.findByRole("button", { name: "Actions for Root Admin" }),
		);

		expect(
			await screen.findByRole("menuitem", { name: "View details" }),
		).toBeInTheDocument();
		expect(screen.queryByRole("menuitem", { name: "Change role" })).not.toBeInTheDocument();
		expect(
			screen.queryByRole("menuitem", { name: "Lock account" }),
		).not.toBeInTheDocument();
	});

	it("hides role and status changes without the permissions", async () => {
		const { user } = await renderApp("/users", {
			systemRole: "SYSTEM_ADMIN",
			permissions: [ADMIN_PERMISSIONS.USERS_READ],
		});
		await user.click(await screen.findByRole("button", { name: "Actions for Lan" }));

		expect(
			await screen.findByRole("menuitem", { name: "View details" }),
		).toBeInTheDocument();
		expect(screen.getAllByRole("menuitem")).toHaveLength(1);
	});

	it("locks an account after confirmation", async () => {
		fakeApi.on("PATCH /admin/users/user-lan/status", {
			id: lan.id,
			isActive: false,
			updatedAt: lan.createdAt,
		});
		const { user } = await renderApp("/users");
		await openRowMenu(user, "Lan", "Lock account");
		const confirm = await dialog();
		expect(confirm.getByText(/Lan will be signed out/)).toBeInTheDocument();

		await user.click(confirm.getByRole("button", { name: "Lock account" }));

		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
		expect(fakeApi.lastRequest("PATCH /admin/users/user-lan/status")?.body).toEqual({
			isActive: false,
		});
	});

	it("keeps the dialog open with the reason when unlocking fails", async () => {
		fakeApi.fail("PATCH /admin/users/user-minh/status", 409, "Account is being deleted");
		const { user } = await renderApp("/users");
		await openRowMenu(user, "Minh", "Unlock account");
		const confirm = await dialog();

		await user.click(confirm.getByRole("button", { name: "Unlock account" }));

		expect(await confirm.findByText("Account is being deleted")).toBeInTheDocument();
	});

	it("saves a new role only after it changed", async () => {
		fakeApi.on("PATCH /admin/users/user-lan/role", {
			id: lan.id,
			systemRole: "SYSTEM_ADMIN",
			updatedAt: lan.createdAt,
		});
		const { user } = await renderApp("/users");
		await openRowMenu(user, "Lan", "Change role");
		const form = await dialog();
		expect(form.getByRole("button", { name: "Save role" })).toBeDisabled();

		await choose(user, form.getByRole("combobox", { name: "System role" }), "System admin");
		await user.click(form.getByRole("button", { name: "Save role" }));

		await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
		expect(fakeApi.lastRequest("PATCH /admin/users/user-lan/role")?.body).toEqual({
			systemRole: "SYSTEM_ADMIN",
		});
	});
});

describe("user details", () => {
	it("lists the workspaces the user belongs to", async () => {
		fakeApi.on("GET /admin/users/user-lan", lanDetail);
		fakeApi.on("GET /admin/users/user-lan/workspaces", page(lanWorkspaces));
		const { user } = await renderApp("/users");
		await openRowMenu(user, "Lan", "View details");
		const details = await dialog();

		expect(await details.findByText("Design Studio")).toBeInTheDocument();
		expect(details.getByText("user-lan")).toBeInTheDocument();
		expect(details.getByText("In trash")).toBeInTheDocument();
		expect(details.getByText("Guest")).toBeInTheDocument();
		expect(details.getByText(/Never opened/)).toBeInTheDocument();
	});

	it("reports a user that cannot be loaded", async () => {
		fakeApi.fail("GET /admin/users/user-lan", 404, "User was removed");
		fakeApi.on("GET /admin/users/user-lan/workspaces", page([]));
		const { user } = await renderApp("/users");
		await openRowMenu(user, "Lan", "View details");

		expect(await screen.findByText("User was removed")).toBeInTheDocument();
	});
});

describe("administrator invitations", () => {
	const invitation = {
		id: "user-new",
		email: "new.admin@admin.taskmanly.app",
		contactEmail: "new.admin@example.test",
		username: "new.admin",
		systemRole: "SUPER_ADMIN",
		activationExpiresAt: "2026-12-20T10:00:00.000Z",
		invitationSent: true,
	};

	it("invites a new administrator with the chosen role", async () => {
		const { user } = await renderApp("/users");
		await rowOf("lan@example.test");
		fakeApi.on("POST /admin/users/invitations", invitation);

		await user.click(screen.getByRole("button", { name: "Invite administrator" }));
		const form = await dialog();
		await user.type(form.getByLabelText("Invitation email"), " new.admin@example.test ");
		expect(form.getByLabelText("Sign-in account")).toHaveValue("new.admin");
		expect(form.getByText("@admin.taskmanly.app")).toBeInTheDocument();
		await choose(user, form.getByRole("combobox", { name: "System role" }), "Super admin");
		await user.click(form.getByRole("button", { name: "Send invitation" }));

		expect(await screen.findByRole("status")).toHaveTextContent(
			"Invitation sent to new.admin@example.test. Sign-in account: new.admin@admin.taskmanly.app.",
		);
		expect(fakeApi.lastRequest("POST /admin/users/invitations")?.body).toEqual({
			email: "new.admin@example.test",
			systemRole: "SUPER_ADMIN",
		});
	});

	it("sends the account name only when the inviter changed it", async () => {
		const { user } = await renderApp("/users");
		await rowOf("lan@example.test");
		fakeApi.on("POST /admin/users/invitations", invitation);

		await user.click(screen.getByRole("button", { name: "Invite administrator" }));
		const form = await dialog();
		const account = form.getByLabelText("Sign-in account");
		await user.type(form.getByLabelText("Invitation email"), "Nam+Ops@example.test");
		expect(account).toHaveValue("namops");

		await user.clear(account);
		await user.type(account, "Nam.Nguyen");
		await user.click(form.getByRole("button", { name: "Send invitation" }));

		await screen.findByRole("status");
		expect(fakeApi.lastRequest("POST /admin/users/invitations")?.body).toEqual({
			email: "Nam+Ops@example.test",
			accountName: "nam.nguyen",
			systemRole: "SYSTEM_ADMIN",
		});
	});

	it("lets the server create the account name when the field is emptied", async () => {
		const { user } = await renderApp("/users");
		await rowOf("lan@example.test");
		fakeApi.on("POST /admin/users/invitations", invitation);

		await user.click(screen.getByRole("button", { name: "Invite administrator" }));
		const form = await dialog();
		await user.type(form.getByLabelText("Invitation email"), "nam@example.test");
		await user.clear(form.getByLabelText("Sign-in account"));
		await user.click(form.getByRole("button", { name: "Send invitation" }));

		await screen.findByRole("status");
		expect(fakeApi.lastRequest("POST /admin/users/invitations")?.body).toEqual({
			email: "nam@example.test",
			systemRole: "SYSTEM_ADMIN",
		});
	});

	it("shows why an invitation was refused", async () => {
		const { user } = await renderApp("/users");
		await rowOf("lan@example.test");
		fakeApi.fail(
			"POST /admin/users/invitations",
			409,
			"An account with this email already exists",
			"USER_ALREADY_EXISTS",
		);

		await user.click(screen.getByRole("button", { name: "Invite administrator" }));
		const form = await dialog();
		await user.type(form.getByLabelText("Invitation email"), "lan@example.test");
		await user.click(form.getByRole("button", { name: "Send invitation" }));

		expect(
			await form.findByText("This account name is already used. Choose another one."),
		).toBeInTheDocument();
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});

	it("resends the invitation of an administrator who has not activated", async () => {
		const { user } = await renderApp("/users");
		await rowOf("minh@example.test");
		fakeApi.on("POST /admin/users/user-minh/invitations/resend", {
			...invitation,
			id: "user-minh",
			email: "minh@example.test",
			contactEmail: "minh@example.test",
		});

		await openRowMenu(user, "Minh", "Resend invitation");
		await user.click((await dialog()).getByRole("button", { name: "Resend" }));

		expect(await screen.findByRole("status")).toHaveTextContent(
			"Invitation sent to minh@example.test",
		);
		expect(
			fakeApi.requests("POST /admin/users/user-minh/invitations/resend"),
		).toHaveLength(1);
	});

	it("hides invitations from admins who cannot change roles", async () => {
		const { user } = await renderApp("/users", {
			systemRole: "SYSTEM_ADMIN",
			permissions: [ADMIN_PERMISSIONS.USERS_READ],
		});
		await rowOf("minh@example.test");

		expect(
			screen.queryByRole("button", { name: "Invite administrator" }),
		).not.toBeInTheDocument();
		await user.click(screen.getByRole("button", { name: "Actions for Minh" }));
		expect(
			screen.queryByRole("menuitem", { name: "Resend invitation" }),
		).not.toBeInTheDocument();
	});
});
