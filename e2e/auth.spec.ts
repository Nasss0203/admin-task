import { API_URL, APP_URL } from "./support/environment.ts";
import { expect, signIn, test } from "./support/fixtures.ts";

test("signs an administrator in and keeps the session after reloads and lost connections", async ({
	page,
	admin,
}) => {
	await signIn(page, admin);

	const heading = page.getByRole("heading", {
		level: 1,
		name: "Admin dashboard",
	});
	await expect(heading).toBeVisible();

	await page.reload();

	await expect(heading).toBeVisible();
	await expect(page).not.toHaveURL(/\/login$/);

	await page.route(`${API_URL}/auth/refresh`, (route) => route.abort());
	await page.reload();

	await expect(
		page.getByRole("heading", { level: 1, name: "Can't reach the server" }),
	).toBeVisible();
	await page.unroute(`${API_URL}/auth/refresh`);
	await page.getByRole("button", { name: "Try again" }).click();

	await expect(heading).toBeVisible();

	await page.route(`${API_URL}/auth/refresh`, (route) => route.abort(), {
		times: 1,
	});
	await page.route(
		`${API_URL}/admin/users?*`,
		(route) =>
			route.fulfill({
				status: 401,
				headers: {
					"access-control-allow-origin": APP_URL,
					"access-control-allow-credentials": "true",
				},
				json: { statusCode: 401, message: "Token expired" },
			}),
		{ times: 1 },
	);
	await page.getByRole("link", { name: "Users", exact: true }).click();

	await expect(page.getByText(admin.email)).toBeVisible();
	await expect(page).toHaveURL(/\/users$/);
});

test("denies a regular user", async ({ page, member }) => {
	await signIn(page, member);

	await expect(
		page.getByRole("heading", { level: 1, name: "Access denied" }),
	).toBeVisible();
	await expect(page.getByRole("heading", { name: "Admin dashboard" })).toHaveCount(0);
});
