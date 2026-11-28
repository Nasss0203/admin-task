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

const PAGE_HEADER = {
	eyebrow: "SaaS & operations",
	title: "Background jobs",
	description:
		"How many jobs wait, run or failed in each BullMQ queue. Failed jobs can be retried one at a time; nothing can be removed from here.",
};

function JobsContent() {
	const queues = useAdminJobQueues();

	return (
		<div className='space-y-6'>
			<PageHeader
				{...PAGE_HEADER}
				actions={
					<>
						{queues.data ? (
							<span className='text-xs text-muted-foreground'>
								Checked {formatDateTime(queues.data.checkedAt)}
							</span>
						) : null}
						<Button
							variant='outline'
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
					</>
				}
			/>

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

	if (access.isPending || !canRead) {
		return (
			<div className='space-y-6'>
				<PageHeader {...PAGE_HEADER} />

				<Card className='py-0 shadow-none'>
					<CardContent className='p-10 text-center text-sm text-muted-foreground'>
						{access.isPending
							? "Loading…"
							: "You don't have permission to view background jobs."}
					</CardContent>
				</Card>
			</div>
		);
	}

	return <JobsContent />;
}
