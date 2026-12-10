import { expect, test } from "@playwright/test";
import { runBackendScript } from "./support/environment.ts";

const target = {
	DB_HOST: "localhost",
	DB_PORT: "5432",
	DB_NAME: "taskmanly_e2e_test",
};

for (const [name, value] of [
	["DB_HOST", "db.example.test"],
	["DB_PORT", "5433"],
	["DB_NAME", "task_manly_v2"],
] as const) {
	test(`refuses to prepare the database when ${name} is wrong`, () => {
		const result = runBackendScript(["prepare"], { ...target, [name]: value });

		expect(result.status).toBe(1);
		expect(result.stderr).toContain(`E2E refused: ${name} must be`);
		expect(result.stdout).toBe("");
	});
}

test("refuses to promote an account that is not a test account", () => {
	const result = runBackendScript(
		["promote-admin", "someone@example.com"],
		target,
	);

	expect(result.status).toBe(1);
	expect(result.stderr).toContain("E2E refused: not a test account");
});

test("refuses to promote when the database is not the E2E database", () => {
	const result = runBackendScript(
		["promote-admin", "admin-x@e2e.example.test"],
		{ ...target, DB_NAME: "task_manly_v2" },
	);

	expect(result.status).toBe(1);
	expect(result.stderr).toContain("E2E refused: DB_NAME must be");
});
