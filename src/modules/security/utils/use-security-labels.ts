import { useTranslations } from "use-intl";

import { codeLabel } from "@/i18n/code-label";

import { ACTIVITY_ENTITY_TYPES, ADMIN_ACTIONS } from "../types";
import { describeUserAgent } from "./describe-user-agent";
import {
	ADMIN_ACTION_TARGET_TYPES,
	LOGIN_FAILURE_REASONS,
	LOGIN_METHODS,
	humanize,
} from "./security-codes";

/**
 * Labels for security codes. Known codes are translated; unknown action,
 * target and object codes keep the humanized code, unknown sign-in reasons
 * and methods keep the raw code, as before translation.
 */
export function useSecurityLabels() {
	const t = useTranslations("security");

	return {
		entityType: (code: string) =>
			codeLabel(ACTIVITY_ENTITY_TYPES, code, (known) => t(`entityTypes.${known}`), humanize(code)),
		adminAction: (code: string) =>
			codeLabel(ADMIN_ACTIONS, code, (known) => t(`actionTypes.${known}`), humanize(code)),
		targetType: (code: string) =>
			codeLabel(ADMIN_ACTION_TARGET_TYPES, code, (known) => t(`targetTypes.${known}`), humanize(code)),
		loginReason: (code: string) =>
			codeLabel(LOGIN_FAILURE_REASONS, code, (known) => t(`loginReasons.${known}`)),
		loginMethod: (code: string) =>
			codeLabel(LOGIN_METHODS, code, (known) => t(`loginMethods.${known}`)),
		userAgent: (userAgent: string | null) =>
			describeUserAgent(userAgent, {
				unknown: t("userAgent.unknown"),
				other: t("userAgent.other"),
			}),
	};
}
