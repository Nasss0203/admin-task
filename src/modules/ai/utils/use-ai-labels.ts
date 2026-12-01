import { useTranslations } from "use-intl";

import { codeLabel } from "@/i18n/code-label";

import { AI_GENERATION_STATUSES } from "../types";
import { AI_CAPABILITIES, ASK_STATUSES } from "./ai-labels";

/** Labels for AI codes. Unknown codes keep the raw code, as before translation. */
export function useAiLabels() {
	const t = useTranslations("ai");

	return {
		capability: (code: string) =>
			codeLabel(AI_CAPABILITIES, code, (known) => t(`capabilities.${known}`)),
		generationStatus: (code: string) =>
			codeLabel(AI_GENERATION_STATUSES, code, (known) => t(`statuses.${known}`)),
		askStatus: (code: string) =>
			codeLabel(ASK_STATUSES, code, (known) => t(`askStatuses.${known}`)),
	};
}
