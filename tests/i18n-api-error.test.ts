import assert from "node:assert/strict";
import test from "node:test";

import {
	resolveApiErrorMessage,
	TRANSLATED_API_ERROR_CODES,
} from "../src/i18n/api-error-message.ts";
import { ApiError } from "../src/shared/api/api-error.ts";

function apiError(code: string | undefined, message: string, statusCode = 400) {
	return new ApiError({ statusCode, code, message });
}

test("translates only the agreed codes", () => {
	assert.deepEqual([...TRANSLATED_API_ERROR_CODES].sort(), [
		"AUTH_INVALID_CREDENTIALS",
		"EMAIL_VERIFICATION_EXPIRED",
		"INVALID_RESPONSE",
		"INVALID_VERIFICATION_TOKEN",
		"NETWORK_ERROR",
		"UNKNOWN_ERROR",
		"USER_ALREADY_EXISTS",
		"USER_INACTIVE",
	]);

	assert.deepEqual(
		resolveApiErrorMessage(apiError("AUTH_INVALID_CREDENTIALS", "Invalid credentials", 401)),
		{ kind: "code", code: "AUTH_INVALID_CREDENTIALS" },
	);
	assert.deepEqual(
		resolveApiErrorMessage(apiError("USER_INACTIVE", "User is inactive", 401)),
		{ kind: "code", code: "USER_INACTIVE" },
	);
});

test("keeps the server message for generic codes", () => {
	const genericCodes = [
		"BAD_REQUEST",
		"VALIDATION_ERROR",
		"UNAUTHORIZED",
		"FORBIDDEN",
		"NOT_FOUND",
		"CONFLICT",
		"RATE_LIMIT_EXCEEDED",
		"INTERNAL_ERROR",
	];
	for (const code of genericCodes) {
		assert.deepEqual(
			resolveApiErrorMessage(apiError(code, `Plan "Pro" is still in use (${code})`)),
			{ kind: "text", text: `Plan "Pro" is still in use (${code})` },
		);
	}
});

test("keeps the server message for an unknown code or no code", () => {
	assert.deepEqual(resolveApiErrorMessage(apiError("SOMETHING_NEW", "New reason")), {
		kind: "text",
		text: "New reason",
	});
	assert.deepEqual(resolveApiErrorMessage(apiError(undefined, "No code here")), {
		kind: "text",
		text: "No code here",
	});
});

test("translates network errors built by the admin client", () => {
	assert.deepEqual(
		resolveApiErrorMessage(apiError("NETWORK_ERROR", "Cannot connect to the server", 0)),
		{ kind: "code", code: "NETWORK_ERROR" },
	);
});

test("uses the fallback for non-ApiError values and missing messages", () => {
	for (const error of [
		new Error("TypeError: x is undefined"),
		"oops",
		null,
		undefined,
		{ code: "AUTH_INVALID_CREDENTIALS", message: "not an ApiError" },
		apiError("BAD_REQUEST", ""),
		apiError(undefined, "   "),
	]) {
		assert.deepEqual(resolveApiErrorMessage(error), { kind: "fallback" });
	}
});
