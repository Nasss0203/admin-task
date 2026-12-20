import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { router } from "@/app/router/router";
import { authStore } from "@/modules/auth/store/auth-store";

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

describe("administrator activation", () => {
	const account = { email: "nam@admin.taskmanly.app", username: "nam" };
	const strongPassword = "Admin#2026";

	async function openActivation(options = { signedIn: false }) {
		if (fakeApi.unset("GET /auth/verify-activation-token")) {
			fakeApi.on("GET /auth/verify-activation-token", account);
		}
		return renderApp("/activate-admin?token=token-1", options);
	}

	async function submitPassword(
		user: Awaited<ReturnType<typeof renderApp>>["user"],
		password: string,
		confirmation = password,
	) {
		const passwordInput = await screen.findByLabelText("Password");
		const confirmationInput = screen.getByLabelText("Confirm password");
		await user.clear(passwordInput);
		await user.type(passwordInput, password);
		await user.clear(confirmationInput);
		await user.type(confirmationInput, confirmation);
		await user.click(screen.getByRole("button", { name: "Activate account" }));
	}

	it("sets the password and returns to sign in with the account filled in", async () => {
		const { user } = await openActivation();
		fakeApi.on("POST /auth/activate-admin", { access_token: "unused-token" });
		fakeApi.on("POST /auth/logout", null);
		expect(await screen.findByLabelText("Sign-in account")).toHaveValue(
			account.email,
		);

		await submitPassword(user, strongPassword);

		expect(await screen.findByText("Sign in to Taskmanly")).toBeInTheDocument();
		expect(currentUrl()).toBe("/login");
		expect(screen.getByLabelText("Work email")).toHaveValue(account.email);
		expect(screen.getByRole("status")).toHaveTextContent("Your account is active");
		expect(
			fakeApi.lastRequest("GET /auth/verify-activation-token")?.params,
		).toEqual({ token: "token-1" });
		expect(fakeApi.lastRequest("POST /auth/activate-admin")?.body).toEqual({
			token: "token-1",
			password: strongPassword,
		});
		expect(fakeApi.requests("POST /auth/logout")).toHaveLength(1);
		expect(JSON.stringify(router.state.location.state)).not.toContain("token-1");
	});

	it.each(["INVALID_VERIFICATION_TOKEN", "EMAIL_VERIFICATION_EXPIRED"])(
		"offers no form when the link is refused with %s",
		async (code) => {
			fakeApi.fail("GET /auth/verify-activation-token", 400, "Refused", code);
			await openActivation();

			expect(await screen.findByText("This link cannot be used")).toBeInTheDocument();
			expect(screen.getByText(/ask a Super Admin to resend/)).toBeInTheDocument();
			expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
			expect(
				fakeApi.requests("GET /auth/verify-activation-token"),
			).toHaveLength(1);
		},
	);

	it("refuses a link without a token and does not ask the server", async () => {
		await renderApp("/activate-admin", { signedIn: false });

		expect(await screen.findByText("This link cannot be used")).toBeInTheDocument();
		expect(fakeApi.requests("GET /auth/verify-activation-token")).toHaveLength(0);
	});

	it("lets the user retry when the link could not be checked", async () => {
		fakeApi.fail("GET /auth/verify-activation-token", 500, "Server is down");
		const { user } = await openActivation();

		const retry = await screen.findByRole(
			"button",
			{ name: "Try again" },
			{ timeout: 4000 },
		);
		expect(screen.queryByText("This link cannot be used")).not.toBeInTheDocument();

		fakeApi.on("GET /auth/verify-activation-token", account);
		await user.click(retry);

		expect(await screen.findByLabelText("Password")).toBeInTheDocument();
	});

	it("explains weak and mismatched passwords without calling the server", async () => {
		const { user } = await openActivation();

		for (const [password, problem] of [
			["Ab#1", "Password needs at least 8 characters."],
			["ADMIN#2026", "Password needs at least 1 lowercase letter."],
			["admin#2026", "Password needs at least 1 uppercase letter."],
			["Admin#####", "Password needs at least 1 number."],
			["Admin12026", "Password needs at least 1 special character."],
		]) {
			await submitPassword(user, password);
			expect(screen.getByText(problem)).toBeInTheDocument();
		}

		await submitPassword(user, strongPassword, "Admin#2027");
		expect(screen.getByText("Passwords do not match.")).toBeInTheDocument();
		expect(fakeApi.requests("POST /auth/activate-admin")).toHaveLength(0);
	});

	it("keeps the form when activation fails so it can be sent again", async () => {
		const { user } = await openActivation();
		fakeApi.fail(
			"POST /auth/activate-admin",
			400,
			"Het han",
			"EMAIL_VERIFICATION_EXPIRED",
		);

		await submitPassword(user, strongPassword);

		expect(await screen.findByRole("alert")).toHaveTextContent(
			"This link has expired.",
		);
		expect(screen.getByLabelText("Password")).toHaveValue(strongPassword);
		expect(screen.getByRole("button", { name: "Activate account" })).toBeEnabled();
		expect(fakeApi.requests("POST /auth/logout")).toHaveLength(0);
	});

	it("ends the open admin session even when sign out fails", async () => {
		const { user } = await openActivation({ signedIn: true });
		await waitFor(() => expect(authStore.getState().user).not.toBeNull());
		fakeApi.on("POST /auth/activate-admin", { access_token: "unused-token" });
		fakeApi.fail("POST /auth/logout", 500, "Sign out failed");

		await submitPassword(user, strongPassword);

		expect(await screen.findByText("Sign in to Taskmanly")).toBeInTheDocument();
		expect(screen.getByLabelText("Work email")).toHaveValue(account.email);
		expect(authStore.getState()).toMatchObject({ accessToken: null, user: null });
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
