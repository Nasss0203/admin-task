import { defineConfig, devices } from "@playwright/test";
import { API_URL, APP_URL, BACKEND_DIR } from "./e2e/support/environment.ts";

const smokeOnly = process.env.ADMIN_E2E_SMOKE === "1";

const adminServer = {
	name: "admin",
	command: smokeOnly
		? "npx vite preview --port 3200 --strictPort"
		: "npx vite build && npx vite preview --port 3200 --strictPort",
	url: APP_URL,
	timeout: 300_000,
	reuseExistingServer: false,
	env: smokeOnly
		? undefined
		: {
				...process.env,
				VITE_API_BASE_URL: API_URL,
				VITE_REALTIME_URL: new URL(API_URL).origin,
			} as Record<string, string>,
};

const backendServer = {
	name: "backend",
	command: "node -r ts-node/register/transpile-only scripts/e2e-backend.ts start",
	cwd: BACKEND_DIR,
	url: API_URL,
	timeout: 120_000,
	reuseExistingServer: false,
	stdout: "pipe" as const,
};

export default defineConfig({
	testDir: "./e2e",
	outputDir: "./test-results",
	fullyParallel: false,
	workers: 1,
	retries: 0,
	forbidOnly: true,
	timeout: 60_000,
	expect: { timeout: 10_000 },
	reporter: "list",
	use: {
		baseURL: APP_URL,
		locale: "en-US",
		trace: "off",
		video: "off",
		screenshot: "off",
	},
	projects: [
		{
			name: "smoke",
			testMatch: /smoke\.spec\.ts$/,
			use: { ...devices["Desktop Chrome"] },
		},
		{
			name: "full",
			testIgnore: /smoke\.spec\.ts$/,
			use: { ...devices["Desktop Chrome"] },
		},
	],
	webServer: smokeOnly ? [adminServer] : [backendServer, adminServer],
});
