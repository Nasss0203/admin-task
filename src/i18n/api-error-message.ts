import { ApiError } from "../shared/api/api-error.ts";

export const TRANSLATED_API_ERROR_CODES = [
	"AUTH_INVALID_CREDENTIALS",
	"USER_INACTIVE",
	"USER_ALREADY_EXISTS",
	"INVALID_VERIFICATION_TOKEN",
	"EMAIL_VERIFICATION_EXPIRED",
	"NETWORK_ERROR",
	"UNKNOWN_ERROR",
	"INVALID_RESPONSE",
] as const;

export type TranslatedApiErrorCode =
	(typeof TRANSLATED_API_ERROR_CODES)[number];

export type ApiErrorMessage =
	| { kind: "code"; code: TranslatedApiErrorCode }
	| { kind: "text"; text: string }
	| { kind: "fallback" };

function isTranslatedCode(code: string): code is TranslatedApiErrorCode {
	return (TRANSLATED_API_ERROR_CODES as readonly string[]).includes(code);
}

export function resolveApiErrorMessage(error: unknown): ApiErrorMessage {
	if (error instanceof ApiError) {
		if (error.code && isTranslatedCode(error.code)) {
			return { kind: "code", code: error.code };
		}
		if (error.message.trim()) {
			return { kind: "text", text: error.message };
		}
	}
	return { kind: "fallback" };
}
