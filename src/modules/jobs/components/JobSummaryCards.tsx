import { CalendarClock, Clock3, LoaderCircle, TriangleAlert } from "lucide-react";
import { useTranslations } from "use-intl";

import { useFormat } from "@/i18n/use-format";
import { StatCard } from "@/shared/components/StatCard";

import type { AdminQueueSnapshot } from "../types";

export function JobSummaryCards({ queues }: { queues: AdminQueueSnapshot[] | undefined }) {
	const t = useTranslations("jobs.summary");
	const format = useFormat();
	const sum = (pick: (queue: AdminQueueSnapshot) => number) =>
		queues ? format.number(queues.reduce((total, queue) => total + pick(queue), 0)) : "—";

	const metrics = [
		{
			id: "waiting",
			label: t("waiting"),
			value: sum((queue) => queue.counts.waiting + queue.counts.prioritized),
			detail: t("waitingHint"),
			icon: Clock3,
			iconClassName: "bg-amber-50 text-amber-600",
		},
		{
			id: "running",
			label: t("running"),
			value: sum((queue) => queue.counts.active),
			detail: t("runningHint"),
			icon: LoaderCircle,
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			id: "scheduled",
			label: t("scheduled"),
			value: sum((queue) => queue.counts.delayed),
			detail: t("scheduledHint"),
			icon: CalendarClock,
			iconClassName: "bg-violet-50 text-violet-600",
		},
		{
			id: "failed",
			label: t("failed"),
			value: sum((queue) => queue.counts.failed),
			detail: t("failedHint"),
			icon: TriangleAlert,
			iconClassName: "bg-rose-50 text-rose-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
			{metrics.map(({ id, ...metric }) => (
				<StatCard key={id} {...metric} />
			))}
		</div>
	);
}
