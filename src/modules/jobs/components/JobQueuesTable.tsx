import { Badge } from "@/components/ui/badge";
import {
	Card,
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
import { formatNumber } from "@/modules/billing/utils/billing-formatters";

import type { AdminQueueSnapshot } from "../types";
import { describeQueue } from "../utils/queue-labels";

const COUNT_COLUMNS = [
	{ key: "waiting", label: "Waiting" },
	{ key: "active", label: "Running" },
	{ key: "delayed", label: "Scheduled" },
	{ key: "failed", label: "Failed" },
	{ key: "completed", label: "Completed*" },
] as const;

export function JobQueuesTable({ queues }: { queues: AdminQueueSnapshot[] }) {
	return (
		<Card className='gap-0 py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<CardTitle>Queues</CardTitle>
				<CardDescription>
					Jobs currently stored in each BullMQ queue. *Completed only counts the
					jobs still kept: each queue deletes finished jobs on its own schedule,
					so it is not the total number of jobs that ran.
				</CardDescription>
			</CardHeader>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-64 pl-6'>Queue</TableHead>
							<TableHead className='min-w-28'>State</TableHead>
							{COUNT_COLUMNS.map((column) => (
								<TableHead key={column.key} className='min-w-20 text-right last:pr-6'>
									{column.label}
								</TableHead>
							))}
						</TableRow>
					</TableHeader>

					<TableBody>
						{queues.map((queue) => {
							const { label, description } = describeQueue(queue.name);

							return (
								<TableRow key={queue.name}>
									<TableCell className='pl-6'>
										<p className='font-medium'>{label}</p>
										<p className='text-xs text-muted-foreground'>
											{description ? `${description} · ` : ""}
											<span className='font-mono'>{queue.name}</span>
										</p>
									</TableCell>
									<TableCell>
										<div className='flex flex-wrap gap-1'>
											{queue.paused ? (
												<Badge variant='destructive'>Paused</Badge>
											) : (
												<Badge variant='secondary'>Active</Badge>
											)}
											{queue.schedulers > 0 ? (
												<Badge variant='outline'>Repeats</Badge>
											) : null}
										</div>
									</TableCell>
									{COUNT_COLUMNS.map((column) => {
										const value = queue.counts[column.key];

										return (
											<TableCell
												key={column.key}
												className={`text-right tabular-nums last:pr-6 ${column.key === "failed" && value > 0 ? "font-medium text-rose-600" : ""}`}
											>
												{formatNumber(value)}
											</TableCell>
										);
									})}
								</TableRow>
							);
						})}
					</TableBody>
				</Table>
			</div>
		</Card>
	);
}
