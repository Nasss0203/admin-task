import assert from "node:assert/strict";
import test from "node:test";

import { dashboardQueryKeys } from "../src/modules/dashboard/hooks/dashboard-query-keys.ts";
import { publishedSitesQueryKeys } from "../src/modules/published-sites/hooks/published-sites-query-keys.ts";
import { queryKeysForAdminChange } from "../src/shared/realtime/admin-change-keys.ts";

test("limit request changes invalidate all statuses and the dashboard overview", () => {
	assert.deepEqual(queryKeysForAdminChange("limit-requests"), [
		["admin", "billing", "limit-requests"],
		dashboardQueryKeys.overview(),
	]);
});

test("published site changes invalidate published sites and the dashboard overview", () => {
	assert.deepEqual(queryKeysForAdminChange("published-sites"), [
		publishedSitesQueryKeys.all,
		dashboardQueryKeys.overview(),
	]);
});

for (const kind of ["x", undefined, 42]) {
	test(`unknown admin change ${String(kind)} invalidates nothing`, () => {
		assert.deepEqual(queryKeysForAdminChange(kind), []);
	});
}
