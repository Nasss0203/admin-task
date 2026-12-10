import { expect, signIn, test } from "./support/fixtures.ts";

test("signs an administrator in and keeps the session after a reload", async ({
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
});

test("denies a regular user", async ({ page, member }) => {
	await signIn(page, member);

	await expect(
		page.getByRole("heading", { level: 1, name: "Access denied" }),
	).toBeVisible();
	await expect(page.getByRole("heading", { name: "Admin dashboard" })).toHaveCount(0);
});
