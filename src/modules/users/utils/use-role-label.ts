import { useTranslations } from "use-intl";

import { codeLabel } from "@/i18n/code-label";

import { SYSTEM_ROLES } from "./user-labels";

export function useRoleLabel() {
	const t = useTranslations("users.roles");

	return (role: string) => codeLabel(SYSTEM_ROLES, role, (code) => t(code));
}
