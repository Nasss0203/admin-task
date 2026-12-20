import { ApiError } from "../../../shared/api/api-error.ts";

const INVALID_LINK_CODES = [
	"INVALID_VERIFICATION_TOKEN",
	"EMAIL_VERIFICATION_EXPIRED",
];

export function isInvalidActivationLink(error: unknown): boolean {
	return (
		error instanceof ApiError &&
		error.code !== undefined &&
		INVALID_LINK_CODES.includes(error.code)
	);
}

const PASSWORD_RULES = [
	["passwordMin", (password: string) => password.length >= 8],
	["passwordMax", (password: string) => password.length <= 100],
	["passwordLower", (password: string) => /[a-z]/.test(password)],
	["passwordUpper", (password: string) => /[A-Z]/.test(password)],
	["passwordNumber", (password: string) => /[0-9]/.test(password)],
	["passwordSpecial", (password: string) => /[^a-zA-Z0-9]/.test(password)],
] as const;

export type PasswordProblem = (typeof PASSWORD_RULES)[number][0];

export function findPasswordProblem(password: string): PasswordProblem | null {
	return PASSWORD_RULES.find(([, passes]) => !passes(password))?.[0] ?? null;
}
