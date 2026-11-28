import { RotateCcw } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useAdminAccess } from "@/modules/auth/hooks";
import { formatDateTime, formatNumber } from "@/modules/billing/utils/billing-formatters";
import { TablePagination } from "@/shared/components/TablePagination";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { FAILED_JOBS_PAGE_SIZE, useAdminFailedJobs } from "../hooks";
import type { AdminQueueSnapshot } from "../types";
import { describeQueue } from "../utils/queue-labels";
import { RetryJobDialog, type RetryJobTarget } from "./RetryJobDialog";

function defaultQueue(queues: AdminQueueSnapshot[]): string | null {
	return (queues.find((queue) => queue.counts.failed > 0) ?? queues[0])?.name ?? null;
}

export function JobFailuresTable({ queues }: { queues: AdminQueueSnapshot[] }) {
	const [selectedQueue, setSelectedQueue] = useState<string | null>(null);
	const [page, setPage] = useState(1);
	const [retryTarget, setRetryTarget] = useState<RetryJobTarget | null>(null);
	const { data: access } = useAdminAccess();
	const canRetry =
		access?.permissions.includes(ADMIN_PERMISSIONS.JOBS_RETRY) ?? false;

	const queue = selectedQueue ?? defaultQueue(queues);
	const failed = useAdminFailedJobs(queue, page);
	const jobs = failed.data?.items ?? [];

	function changeQueue(value: string) {
		setSelectedQueue(value);
		setPage(1);
	}

	return (
		<Card className='gap-0 py-0 shadow-none'>
			<CardHeader className='flex flex-row flex-wrap items-start justify-between gap-3 border-b py-4'>
				<div className='min-w-0'>
					<CardTitle>Failed jobs</CardTitle>
					<CardDescription>
						Failed jobs still kept by the queue, newest first. Only the error
						message is shown; job data is never sent to the admin app.
					</CardDescription>
				</div>

				{queue ? (
					<Select value={queue} onValueChange={changeQueue}>
						<SelectTrigger className='w-60' aria-label='Queue'>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{queues.map((item) => (
								<SelectItem key={item.name} value={item.name}>
									{describeQueue(item.name).label} ({formatNumber(item.counts.failed)})
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				) : null}
			</CardHeader>

			{failed.isError ? (
				<CardContent className='p-5 text-sm text-rose-600'>
					{failed.error instanceof Error
						? failed.error.message
						: "Unable to load failed jobs"}
				</CardContent>
			) : failed.isPending ? (
				<CardContent className='p-5 text-sm text-muted-foreground'>
					Loading failed jobs…
				</CardContent>
			) : jobs.length === 0 ? (
				<CardContent className='p-5 text-sm text-muted-foreground'>
					No failed jobs are stored in this queue.
				</CardContent>
			) : (
				<>
					<div className='overflow-x-auto'>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead className='min-w-40 pl-6'>Failed at</TableHead>
									<TableHead className='min-w-48'>Job</TableHead>
									<TableHead className='min-w-20 text-right'>Tries</TableHead>
									<TableHead className='min-w-72'>Error</TableHead>
									{canRetry ? <TableHead className='pr-6' /> : null}
								</TableRow>
							</TableHeader>

							<TableBody>
								{jobs.map((job, index) => (
									<TableRow key={job.id ?? `${job.name}-${index}`}>
										<TableCell className='pl-6 whitespace-nowrap'>
											{formatDateTime(job.failedAt)}
										</TableCell>
										<TableCell>
											<div className='font-mono text-xs'>{job.name}</div>
											{job.id ? (
												<div className='text-xs text-muted-foreground'>#{job.id}</div>
											) : null}
										</TableCell>
										<TableCell className='text-right tabular-nums'>
											{formatNumber(job.attemptsMade)}
										</TableCell>
										<TableCell className='max-w-md text-xs whitespace-normal break-words text-rose-600'>
											{job.failedReason ?? "No error message"}
										</TableCell>
										{canRetry ? (
											<TableCell className='pr-6 text-right'>
												{job.id && queue ? (
													<Button
														variant='outline'
														size='sm'
														onClick={() =>
															setRetryTarget({
																queue,
																jobId: job.id as string,
																jobName: job.name,
															})
														}
													>
														<RotateCcw className='size-4' />
														Retry
													</Button>
												) : null}
											</TableCell>
										) : null}
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>

					<TablePagination
						page={failed.data?.page ?? page}
						limit={failed.data?.limit ?? FAILED_JOBS_PAGE_SIZE}
						total={failed.data?.total ?? 0}
						totalPages={failed.data?.totalPages ?? 0}
						isFetching={failed.isFetching}
						onPageChange={setPage}
					/>
				</>
			)}

			<RetryJobDialog
				target={retryTarget}
				onOpenChange={(open) => {
					if (!open) {
						setRetryTarget(null);
					}
				}}
			/>
		</Card>
	);
}
