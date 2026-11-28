import { CalendarClock, Clock3, LoaderCircle, TriangleAlert } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { formatNumber } from "@/modules/billing/utils/billing-formatters";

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
			color: "bg-amber-50 text-amber-600",
		},
		{
			label: "Running",
			value: sum((queue) => queue.counts.active),
			detail: "Jobs being processed now",
			icon: LoaderCircle,
			color: "bg-blue-50 text-blue-600",
		},
		{
			label: "Scheduled",
			value: sum((queue) => queue.counts.delayed),
			detail: "Retries and timed jobs",
			icon: CalendarClock,
			color: "bg-violet-50 text-violet-600",
		},
		{
			label: "Failed (kept)",
			value: sum((queue) => queue.counts.failed),
			detail: "Failures still stored in Redis",
			icon: TriangleAlert,
			color: "bg-rose-50 text-rose-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
			{metrics.map(({ label, value, detail, icon: Icon, color }) => (
				<Card key={label} className='py-0 shadow-none'>
					<CardContent className='flex items-start gap-4 p-5'>
						<div className={`grid size-10 shrink-0 place-items-center rounded-xl ${color}`}>
							<Icon className='size-[18px]' />
						</div>

						<div className='min-w-0'>
							<p className='text-xs text-muted-foreground'>{label}</p>
							<p className='mt-1 text-xl font-semibold'>{value}</p>
							<p className='mt-1 truncate text-xs text-muted-foreground'>{detail}</p>
						</div>
					</CardContent>
				</Card>
			))}
		</div>
	);
}
