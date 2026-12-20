import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { fakeApi } from "./support/fake-api";
import { choose, currentUrl, renderApp, signInAs } from "./support/render-app";

describe("sign in", () => {
	it("sends a visitor without a session to the login page", async () => {
		await renderApp("/users", { signedIn: false });

		expect(await screen.findByText("Sign in to Taskmanly")).toBeInTheDocument();
		expect(currentUrl()).toBe("/login");
	});

	it("signs in with a trimmed email and opens the requested page", async () => {
		const { user } = await renderApp("/", { signedIn: false });
		await screen.findByText("Sign in to Taskmanly");
		signInAs();
		fakeApi.on("POST /auth/login", { access_token: "new-token" });

		await user.type(screen.getByLabelText("Work email"), " root@example.test ");
		await user.type(screen.getByLabelText("Password"), "test-password");
		await user.click(screen.getByRole("button", { name: "Continue securely" }));

		expect(
			await screen.findByRole("heading", { name: "Admin dashboard" }),
		).toBeInTheDocument();
		expect(fakeApi.lastRequest("POST /auth/login")?.body).toEqual({
			email: "root@example.test",
			password: "test-password",
		});
		expect(fakeApi.lastRequest("GET /admin/access/me")?.authorization).toBe(
			"Bearer new-token",
		);
	});

	it("shows the server reason when the password is wrong", async () => {
		const { user } = await renderApp("/login", { signedIn: false });
		fakeApi.fail(
			"POST /auth/login",
			401,
			"Invalid credentials",
			"AUTH_INVALID_CREDENTIALS",
		);

		await user.type(await screen.findByLabelText("Work email"), "root@example.test");
		await user.type(screen.getByLabelText("Password"), "wrong-password");
		await user.click(screen.getByRole("button", { name: "Continue securely" }));

		expect(await screen.findByRole("alert")).toHaveTextContent("Invalid credentials");
		expect(currentUrl()).toBe("/login");
	});

	it("refuses an account without administrator access", async () => {
		await renderApp("/", { accessFailure: 403 });

		expect(await screen.findByText("Access denied")).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
	});

	it("lets a refused account sign out from the access denied screen", async () => {
		const { user } = await renderApp("/", { accessFailure: 403 });
		await screen.findByText("Access denied");
		fakeApi.on("POST /auth/logout", null);

		await user.click(screen.getByRole("button", { name: "Sign out" }));

		expect(await screen.findByText("Sign in to Taskmanly")).toBeInTheDocument();
		expect(fakeApi.requests("POST /auth/logout")).toHaveLength(1);
	});

	it("lets the admin retry when access could not be verified", async () => {
		const { user } = await renderApp("/", { accessFailure: 500 });
		const retry = await screen.findByRole("button", { name: "Try again" });
		expect(screen.getByText("Unable to verify access")).toBeInTheDocument();

		signInAs();
		await user.click(retry);

		expect(
			await screen.findByRole("heading", { name: "Admin dashboard" }),
		).toBeInTheDocument();
	});
});

describe("admin layout", () => {
	it("signs out and returns to the login page", async () => {
		const { user } = await renderApp("/");
		await screen.findByRole("heading", { name: "Admin dashboard" });
		fakeApi.on("POST /auth/logout", null);

		await user.click(screen.getByRole("button", { name: /Root Admin/ }));
		await user.click(await screen.findByRole("menuitem", { name: "Sign out" }));

		expect(await screen.findByText("Sign in to Taskmanly")).toBeInTheDocument();
		expect(fakeApi.requests("POST /auth/logout")).toHaveLength(1);
	});

	it("switches the interface to Vietnamese and remembers the choice", async () => {
		const { user } = await renderApp("/");
		await screen.findByRole("heading", { name: "Admin dashboard" });

		await choose(user, screen.getByRole("combobox", { name: "Language" }), "Tiếng Việt");

		await waitFor(() => expect(document.documentElement).toHaveAttribute("lang", "vi"));
		expect(
			screen.queryByRole("heading", { name: "Admin dashboard" }),
		).not.toBeInTheDocument();
		expect(Object.values({ ...localStorage })).toContain("vi");
	});

	it("redirects an unknown address to the dashboard", async () => {
		await renderApp("/does-not-exist");

		expect(
			await screen.findByRole("heading", { name: "Admin dashboard" }),
		).toBeInTheDocument();
		expect(currentUrl()).toBe("/");
	});
});
