import { act, render, screen, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";

import { App } from "@/app/App";
import { AppProviders } from "@/app/providers/AppProviders";
import { router } from "@/app/router/router";
import { authStore } from "@/modules/auth/store/auth-store";
import {
	ADMIN_PERMISSIONS,
	type AdminPermission,
	type SystemRole,
} from "@/shared/permissions";

import { fakeApi } from "./fake-api";
import { ADMIN_ID, adminUser, dashboardOverview, dashboardTrend } from "./fixtures";

interface RenderAppOptions {
	permissions?: readonly AdminPermission[];
	systemRole?: SystemRole;
	signedIn?: boolean;
	accessFailure?: number;
	arrange?: () => void;
}

export function signInAs({
	permissions = Object.values(ADMIN_PERMISSIONS),
	systemRole = "SUPER_ADMIN",
}: RenderAppOptions = {}) {
	fakeApi.on("POST /auth/refresh", { access_token: "test-access-token" });
	fakeApi.on("GET /auth/me", { ...adminUser, systemRole });
	fakeApi.on("GET /admin/access/me", {
		userId: ADMIN_ID,
		systemRole,
		permissions,
	});
}

export async function renderApp(path: string, options: RenderAppOptions = {}) {
	authStore.clear();
	authStore.startBootstrap();

	if (options.signedIn === false) {
		fakeApi.fail("POST /auth/refresh", 401, "Refresh token is missing");
	} else {
		signInAs(options);
	}

	if (options.accessFailure) {
		fakeApi.fail(
			"GET /admin/access/me",
			options.accessFailure,
			"Access check failed",
		);
	}

	if (fakeApi.unset("GET /admin/limit-requests")) {
		fakeApi.on("GET /admin/limit-requests", []);
	}
	if (fakeApi.unset("GET /admin/dashboard/overview")) {
		fakeApi.on("GET /admin/dashboard/overview", dashboardOverview);
	}
	if (fakeApi.unset("GET /admin/dashboard/trends")) {
		fakeApi.on("GET /admin/dashboard/trends", dashboardTrend);
	}

	options.arrange?.();

	await act(() => router.navigate(path));
	const view = render(
		<AppProviders>
			<App />
		</AppProviders>,
	);

	return { ...view, user: userEvent.setup({ pointerEventsCheck: 0 }) };
}

export function currentUrl(): string {
	return `${router.state.location.pathname}${router.state.location.search}`;
}

export async function choose(user: UserEvent, trigger: HTMLElement, option: string) {
	await user.click(trigger);
	await user.click(await screen.findByRole("option", { name: option }));
}

export async function rowOf(text: string | RegExp): Promise<HTMLElement> {
	const cell = await screen.findByText(text);
	const row = cell.closest("tr");
	if (!row) throw new Error(`"${String(text)}" is not inside a table row`);
	return row;
}

export async function openRowMenu(user: UserEvent, name: string, item: string) {
	await user.click(await screen.findByRole("button", { name: `Actions for ${name}` }));
	await user.click(await screen.findByRole("menuitem", { name: item }));
}

export async function dialog() {
	return within(await screen.findByRole("dialog"));
}
