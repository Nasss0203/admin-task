import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
	plugins: [react()],
	resolve: {
		alias: {
			"@": fileURLToPath(new URL("./src", import.meta.url)),
		},
	},
	test: {
		environment: "jsdom",
		setupFiles: ["./tests/ui/support/setup.ts"],
		include: ["tests/ui/**/*.test.{ts,tsx}"],
		env: {
			VITE_API_BASE_URL: "/api/v1",
			VITE_REALTIME_URL: "",
		},
		testTimeout: 30_000,
		coverage: {
			provider: "v8",
			reporter: ["text-summary", "lcovonly"],
			include: ["src/**/*.{ts,tsx}"],
			exclude: ["src/**/*.d.ts"],
		},
	},
});
