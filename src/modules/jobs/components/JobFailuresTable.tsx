import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { formatDateTime, formatNumber } from "@/modules/billing/utils/billing-formatters";

import type { AdminQueueSnapshot } from "../types";
import { describeQueue } from "../utils/queue-labels";

export function JobFailuresTable({ queues }: { queues: AdminQueueSnapshot[] }) {
	const failures = queues
		.flatMap((queue) =>
			queue.recentFailures.map((job, index) => ({
				...job,
				queue: queue.name,
				key: `${queue.name}-${job.id ?? index}`,
			})),
		)
		.sort((a, b) => (b.failedAt ?? "").localeCompare(a.failedAt ?? ""));

	return (
		<Card className='gap-0 py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<CardTitle>Recent failures</CardTitle>
				<CardDescription>
					Up to 10 kept failures per queue, newest first. Only the error message is
					shown; job data is never sent to the admin app.
				</CardDescription>
			</CardHeader>

			{failures.length === 0 ? (
				<CardContent className='p-5 text-sm text-muted-foreground'>
					No failed jobs are stored.
				</CardContent>
			) : (
				<div className='overflow-x-auto'>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead className='min-w-40 pl-6'>Failed at</TableHead>
								<TableHead className='min-w-44'>Queue</TableHead>
								<TableHead className='min-w-48'>Job</TableHead>
								<TableHead className='min-w-20 text-right'>Tries</TableHead>
								<TableHead className='min-w-72 pr-6'>Error</TableHead>
							</TableRow>
						</TableHeader>

						<TableBody>
							{failures.map((job) => (
								<TableRow key={job.key}>
									<TableCell className='pl-6 whitespace-nowrap'>
										{formatDateTime(job.failedAt)}
									</TableCell>
									<TableCell>{describeQueue(job.queue).label}</TableCell>
									<TableCell className='font-mono text-xs'>{job.name}</TableCell>
									<TableCell className='text-right tabular-nums'>
										{formatNumber(job.attemptsMade)}
									</TableCell>
									<TableCell className='max-w-md pr-6 text-xs whitespace-normal break-words text-rose-600'>
										{job.failedReason ?? "No error message"}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			)}
		</Card>
	);
}
