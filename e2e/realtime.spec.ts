import {
	expect,
	registerAccount,
	signIn,
	test,
} from "./support/fixtures.ts";

test("shows a newly registered user on the Users screen without a reload", async ({
	page,
	admin,
}) => {
	const connected = new Promise<void>((resolve) => {
		page.on("websocket", (socket) => {
			socket.on("framereceived", ({ payload }) => {
				if (String(payload).startsWith("40/realtime")) resolve();
			});
		});
	});

	await signIn(page, admin);
	await expect(
		page.getByRole("heading", { level: 1, name: "Admin dashboard" }),
	).toBeVisible();
	await page.getByRole("link", { name: "Users" }).first().click();
	await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
	await connected;
	await page.waitForLoadState("networkidle");

	const newcomer = await registerAccount("newcomer");

	await expect(page.getByText(newcomer.email)).toBeVisible({ timeout: 10_000 });
});
