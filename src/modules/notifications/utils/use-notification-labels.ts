import { useTranslations } from "use-intl";

import { codeLabel } from "@/i18n/code-label";

import {
	NOTIFICATION_SENDERS,
	NOTIFICATION_TYPES,
	SLACK_DELIVERY_STATUSES,
} from "./notification-labels";

/** Labels for notification codes. Unknown codes keep the raw code, as before translation. */
export function useNotificationLabels() {
	const t = useTranslations("notifications");

	return {
		type: (code: string) =>
			codeLabel(NOTIFICATION_TYPES, code, (known) => t(`types.${known}`)),
		sender: (code: string) =>
			codeLabel(NOTIFICATION_SENDERS, code, (known) => t(`senders.${known}`)),
		slackStatus: (code: string) =>
			codeLabel(SLACK_DELIVERY_STATUSES, code, (known) => t(`slackStatuses.${known}`)),
	};
}
