import { CalendarClock, Clock3, LoaderCircle, TriangleAlert } from "lucide-react";

import { formatNumber } from "@/modules/billing/utils/billing-formatters";
import { StatCard } from "@/shared/components/StatCard";

import type { AdminQueueSnapshot } from "../types";

export function JobSummaryCards({ queues }: { queues: AdminQueueSnapshot[] | undefined }) {
	const sum = (pick: (queue: AdminQueueSnapshot) => number) =>
		queues ? formatNumber(queues.reduce((total, queue) => total + pick(queue), 0)) : "—";

	const metrics = [
		{
			label: "Waiting",
			value: sum((queue) => queue.counts.waiting + queue.counts.prioritized),
			detail: "Jobs ready to run",
			icon: Clock3,
			iconClassName: "bg-amber-50 text-amber-600",
		},
		{
			label: "Running",
			value: sum((queue) => queue.counts.active),
			detail: "Jobs being processed now",
			icon: LoaderCircle,
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			label: "Scheduled",
			value: sum((queue) => queue.counts.delayed),
			detail: "Retries and timed jobs",
			icon: CalendarClock,
			iconClassName: "bg-violet-50 text-violet-600",
		},
		{
			label: "Failed (kept)",
			value: sum((queue) => queue.counts.failed),
			detail: "Failures still stored in Redis",
			icon: TriangleAlert,
			iconClassName: "bg-rose-50 text-rose-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
			{metrics.map((metric) => (
				<StatCard key={metric.label} {...metric} />
			))}
		</div>
	);
}
