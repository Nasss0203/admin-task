import { randomBytes } from "node:crypto";
import {
	expect,
	request,
	test as base,
	type APIRequest,
	type APIResponse,
	type Page,
} from "@playwright/test";
import { API_URL, runBackendScript } from "./environment.ts";

export type Credentials = {
	id: string;
	email: string;
	password: string;
};

type WorkerFixtures = {
	admin: Credentials;
	member: Credentials;
};

export async function readData<T>(response: APIResponse): Promise<T> {
	expect(response.ok(), `${response.url()} returned ${response.status()}`).toBe(
		true,
	);
	return ((await response.json()) as { data: T }).data;
}

export async function registerAccount(
	role: string,
	requests: APIRequest = request,
): Promise<Credentials> {
	const username = `${role}-${randomBytes(6).toString("hex")}`;
	const email = `${username}@e2e.example.test`;
	const password = randomBytes(18).toString("base64url");
	const api = await requests.newContext();

	try {
		const user = await readData<{ id: string }>(
			await api.post(`${API_URL}/auth/register`, {
				data: { email, username, password },
			}),
		);
		const verified = runBackendScript(["verify-email", email]);
		expect(verified.status, verified.stderr).toBe(0);
		return { id: user.id, email, password };
	} finally {
		await api.dispose();
	}
}

async function registerAdmin(requests: APIRequest): Promise<Credentials> {
	const account = await registerAccount("admin", requests);
	const promoted = runBackendScript(["promote-admin", account.email]);
	expect(promoted.status, promoted.stderr).toBe(0);
	return account;
}

export async function signIn(page: Page, account: Credentials) {
	await page.goto("/login");
	await page.getByLabel("Work email").fill(account.email);
	await page.getByLabel("Password").fill(account.password);
	await page.getByRole("button", { name: "Continue securely" }).click();
}

export function collectPageErrors(page: Page) {
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	return errors;
}

export const test = base.extend<object, WorkerFixtures>({
	admin: [
		async ({ playwright }, use) => use(await registerAdmin(playwright.request)),
		{ scope: "worker" },
	],
	member: [
		async ({ playwright }, use) =>
			use(await registerAccount("member", playwright.request)),
		{ scope: "worker" },
	],
});

export { expect };
