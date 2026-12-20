import { useTranslations } from "use-intl";

import { resolveApiErrorMessage } from "./api-error-message";

export function useApiErrorMessage() {
	const t = useTranslations("errors");

	return (error: unknown, fallback?: string): string => {
		const message = resolveApiErrorMessage(error);
		if (message.kind === "code") {
			return t(`api.${message.code}`);
		}
		if (message.kind === "text") {
			return message.text;
		}
		return fallback ?? t("fallback");
	};
}
