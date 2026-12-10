import { expect, test } from "@playwright/test";

test("opens the sign-in page for a signed-out visitor without page errors", async ({
	page,
}) => {
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));

	await page.goto("/");

	await expect(page).toHaveURL(/\/login$/);
	await expect(
		page.getByRole("button", { name: "Continue securely" }),
	).toBeVisible();
	expect(errors).toEqual([]);
});
