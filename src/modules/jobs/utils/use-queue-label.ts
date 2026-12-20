import { useTranslations } from "use-intl";

import { KNOWN_QUEUES, type KnownQueue } from "./queue-labels";

/**
 * Name and description of a queue. Known queues are translated; an unknown
 * queue keeps its raw name and has no description, as before translation.
 */
export function useDescribeQueue() {
	const t = useTranslations("jobs.queueNames");

	return (name: string): { label: string; description: string } =>
		(KNOWN_QUEUES as readonly string[]).includes(name)
			? {
					label: t(`${name as KnownQueue}.label`),
					description: t(`${name as KnownQueue}.description`),
				}
			: { label: name, description: "" };
}
