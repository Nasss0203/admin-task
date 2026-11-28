import { LoaderCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAdminAccess } from "@/modules/auth/hooks";
import { formatDateTime } from "@/modules/billing/utils/billing-formatters";
import { PageHeader } from "@/shared/components/PageHeader";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { JobFailuresTable } from "../components/JobFailuresTable";
import { JobQueuesTable } from "../components/JobQueuesTable";
import { JobSummaryCards } from "../components/JobSummaryCards";
import { useAdminJobQueues } from "../hooks";

function JobsContent() {
	const queues = useAdminJobQueues();

	return (
		<div className='space-y-4'>
			<div className='flex flex-wrap items-center gap-3'>
				<Button
					variant='outline'
					size='sm'
					onClick={() => void queues.refetch()}
					disabled={queues.isFetching}
				>
					{queues.isFetching ? (
						<LoaderCircle className='size-4 animate-spin' />
					) : (
						<RefreshCw className='size-4' />
					)}
					Refresh
				</Button>

				{queues.data ? (
					<span className='text-sm text-muted-foreground'>
						Checked {formatDateTime(queues.data.checkedAt)}
					</span>
				) : null}
			</div>

			{queues.isError ? (
				<Card className='py-0 shadow-none'>
					<CardContent className='p-10 text-center text-sm text-rose-600'>
						{queues.error instanceof Error
							? queues.error.message
							: "Unable to load job queues"}
					</CardContent>
				</Card>
			) : (
				<>
					<JobSummaryCards queues={queues.data?.queues} />

					{queues.data ? (
						<>
							<JobQueuesTable queues={queues.data.queues} />
							<JobFailuresTable queues={queues.data.queues} />
						</>
					) : null}
				</>
			)}
		</div>
	);
}

export function JobsPage() {
	const access = useAdminAccess();
	const canRead =
		access.data?.permissions.includes(ADMIN_PERMISSIONS.JOBS_READ) ?? false;

	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow='Background operations'
				title='Background jobs'
				description='How many jobs wait, run or failed in each BullMQ queue. Read only: jobs cannot be retried or removed from here.'
			/>

			{access.isPending || !canRead ? (
				<Card className='py-0 shadow-none'>
					<CardContent className='p-10 text-center text-sm text-muted-foreground'>
						{access.isPending
							? "Loading…"
							: "You don't have permission to view background jobs."}
					</CardContent>
				</Card>
			) : (
				<JobsContent />
			)}
		</div>
	);
}
