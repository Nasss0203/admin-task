import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const APP_URL = "http://localhost:3200";
export const API_URL = "http://localhost:8081/api/v1";
export const BACKEND_DIR = fileURLToPath(
	new URL("../../../be-task-management", import.meta.url),
);

export function runBackendScript(
	args: string[],
	env: Record<string, string> = {},
) {
	return spawnSync(
		process.execPath,
		["-r", "ts-node/register/transpile-only", "scripts/e2e-backend.ts", ...args],
		{
			cwd: BACKEND_DIR,
			env: { ...process.env, ...env },
			encoding: "utf8",
		},
	);
}
