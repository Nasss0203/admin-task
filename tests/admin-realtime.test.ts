import assert from "node:assert/strict";
import test from "node:test";

import { queryKeysForAdminChange } from "../src/shared/realtime/admin-change-keys.ts";
import { createVisibleTabInvalidator } from "../src/shared/realtime/visible-tab-invalidator.ts";

const cases: Array<[string, unknown[][]]> = [
	[
		"users",
		[
			["admin", "users"],
			["admin", "access"],
			["admin", "dashboard"],
		],
	],
	[
		"workspaces",
		[
			["admin", "workspaces"],
			["admin", "dashboard"],
		],
	],
	[
		"security",
		[
			["admin", "sessions"],
			["admin", "audit-actions"],
		],
	],
	["activities", [["admin", "activities"]]],
	[
		"billing",
		[
			["admin", "billing"],
			["admin", "dashboard"],
		],
	],
	[
		"limit-requests",
		[
			["admin", "billing", "limit-requests"],
			["admin", "dashboard"],
		],
	],
	[
		"templates",
		[
			["admin", "templates"],
			["admin", "template-categories"],
			["admin", "billing"],
			["admin", "dashboard"],
		],
	],
	[
		"published-sites",
		[
			["admin", "published-sites"],
			["admin", "dashboard"],
		],
	],
	["notifications", [["admin", "notifications"]]],
	["jobs", [["admin", "jobs"]]],
];

for (const [kind, keys] of cases) {
	test(`${kind} changes invalidate ${keys.map((key) => key.join("/")).join(", ")}`, () => {
		assert.deepEqual(queryKeysForAdminChange(kind), keys);
	});
}

for (const kind of ["x", "ai", "toString", "__proto__", undefined, 42]) {
	test(`unknown admin change ${String(kind)} invalidates nothing`, () => {
		assert.deepEqual(queryKeysForAdminChange(kind), []);
	});
}

function fakeVisibility(hidden: boolean) {
	const listeners = new Set<() => void>();
	return {
		hidden,
		addEventListener: (_type: string, listener: () => void) => {
			listeners.add(listener);
		},
		removeEventListener: (_type: string, listener: () => void) => {
			listeners.delete(listener);
		},
		show() {
			this.hidden = false;
			for (const listener of listeners) listener();
		},
		listeners,
	};
}

function fakeQueryClient() {
	const invalidated: unknown[] = [];
	const refetched: unknown[] = [];
	return {
		invalidated,
		refetched,
		invalidateQueries: (filters: unknown) => {
			invalidated.push(filters);
			return Promise.resolve();
		},
		refetchQueries: (filters: unknown) => {
			refetched.push(filters);
			return Promise.resolve();
		},
	};
}

type RefetchFilters = {
	type: string;
	predicate: (query: { state: { isInvalidated: boolean } }) => boolean;
};

test("a visible tab refetches active queries right away", () => {
	const client = fakeQueryClient();
	const invalidator = createVisibleTabInvalidator(
		client as never,
		fakeVisibility(false) as never,
	);
	invalidator.invalidate(["admin", "users"]);
	assert.deepEqual(client.invalidated, [
		{ queryKey: ["admin", "users"], refetchType: "active" },
	]);
});

test("a hidden tab only marks queries stale and refetches them when shown", () => {
	const client = fakeQueryClient();
	const visibility = fakeVisibility(true);
	const invalidator = createVisibleTabInvalidator(
		client as never,
		visibility as never,
	);
	invalidator.invalidate(["admin", "dashboard"]);
	assert.deepEqual(client.invalidated, [
		{ queryKey: ["admin", "dashboard"], refetchType: "none" },
	]);
	assert.equal(client.refetched.length, 0);

	visibility.show();
	assert.equal(client.refetched.length, 1);
	const filters = client.refetched[0] as RefetchFilters;
	assert.equal(filters.type, "active");
	assert.equal(filters.predicate({ state: { isInvalidated: true } }), true);
	assert.equal(filters.predicate({ state: { isInvalidated: false } }), false);
});

test("dispose stops refetching on later tab shows", () => {
	const client = fakeQueryClient();
	const visibility = fakeVisibility(true);
	createVisibleTabInvalidator(client as never, visibility as never).dispose();
	visibility.show();
	assert.equal(client.refetched.length, 0);
	assert.equal(visibility.listeners.size, 0);
});
