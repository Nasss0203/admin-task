import {
	collectPageErrors,
	expect,
	signIn,
	test,
} from "./support/fixtures.ts";

const screens = [
	["/users", "Users"],
	["/workspaces", "Workspaces"],
	["/billing", "Plans & billing"],
	["/templates", "Templates"],
	["/published-sites", "Published sites"],
	["/notifications", "Notifications"],
	["/security?tab=sessions", "Audit & security"],
	["/security", "Audit & security"],
	["/jobs", "Background jobs"],
] as const;

test("opens every data screen with its title and no page errors", async ({
	page,
	admin,
}) => {
	const errors = collectPageErrors(page);
	await signIn(page, admin);
	await expect(
		page.getByRole("heading", { level: 1, name: "Admin dashboard" }),
	).toBeVisible();

	for (const [path, title] of screens) {
		await test.step(path, async () => {
			await page.goto(path);
			await expect(
				page.getByRole("heading", { level: 1, name: title }),
			).toBeVisible();
			await expect(page.getByRole("heading", { name: "Unable to verify access" })).toHaveCount(0);
		});
	}

	await page.goto("/security?tab=sessions");
	await expect(page.getByRole("tab", { name: "Sessions" })).toHaveAttribute(
		"aria-selected",
		"true",
	);
	expect(errors).toEqual([]);
});
