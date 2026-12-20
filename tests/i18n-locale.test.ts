import assert from "node:assert/strict";
import test from "node:test";

import {
	defaultLocale,
	isAppLocale,
	LOCALE_STORAGE_KEY,
	toIntlLocale,
} from "../src/i18n/config.ts";
import {
	readStoredLocale,
	writeStoredLocale,
} from "../src/i18n/locale-storage.ts";

function memoryStorage(initial?: string) {
	const values = new Map<string, string>();
	if (initial !== undefined) values.set(LOCALE_STORAGE_KEY, initial);
	return {
		values,
		getItem: (key: string) => values.get(key) ?? null,
		setItem: (key: string, value: string) => {
			values.set(key, value);
		},
	};
}

test("accepts only en and vi", () => {
	assert.equal(isAppLocale("en"), true);
	assert.equal(isAppLocale("vi"), true);
	for (const value of ["", "EN", "fr", "vi-VN", null, undefined, 1, {}]) {
		assert.equal(isAppLocale(value), false, String(value));
	}
	assert.equal(defaultLocale, "en");
});

test("maps locales to en-US and vi-VN", () => {
	assert.equal(toIntlLocale("en"), "en-US");
	assert.equal(toIntlLocale("vi"), "vi-VN");
});

test("reads a valid stored locale", () => {
	assert.equal(readStoredLocale(() => memoryStorage("vi")), "vi");
	assert.equal(readStoredLocale(() => memoryStorage("en")), "en");
});

test("falls back to en for an empty, unknown or missing value", () => {
	assert.equal(readStoredLocale(() => memoryStorage()), "en");
	assert.equal(readStoredLocale(() => memoryStorage("")), "en");
	assert.equal(readStoredLocale(() => memoryStorage("fr")), "en");
	assert.equal(readStoredLocale(() => memoryStorage("VI")), "en");
	assert.equal(readStoredLocale(() => null), "en");
});

test("falls back to en when storage cannot be read", () => {
	assert.equal(
		readStoredLocale(() => {
			throw new Error("SecurityError");
		}),
		"en",
	);
	assert.equal(
		readStoredLocale(() => ({
			getItem: () => {
				throw new Error("SecurityError");
			},
			setItem: () => {},
		})),
		"en",
	);
});

test("writes the locale under the admin key", () => {
	const storage = memoryStorage();
	assert.equal(writeStoredLocale("vi", () => storage), true);
	assert.equal(storage.values.get("taskmanly-admin-locale"), "vi");
});

test("reports a failed write without throwing", () => {
	assert.equal(
		writeStoredLocale("vi", () => ({
			getItem: () => null,
			setItem: () => {
				throw new Error("QuotaExceededError");
			},
		})),
		false,
	);
	assert.equal(
		writeStoredLocale("vi", () => {
			throw new Error("SecurityError");
		}),
		false,
	);
	assert.equal(writeStoredLocale("vi", () => null), false);
});
