import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

import { useRetryAdminFailedJob } from "../hooks";
import { describeQueue } from "../utils/queue-labels";

export interface RetryJobTarget {
	queue: string;
	jobId: string;
	jobName: string;
}

interface RetryJobDialogProps {
	target: RetryJobTarget | null;
	onOpenChange: (open: boolean) => void;
}

function RetryJobForm({
	target,
	onClose,
}: {
	target: RetryJobTarget;
	onClose: () => void;
}) {
	const retry = useRetryAdminFailedJob();

	return (
		<>
			<DialogHeader>
				<DialogTitle>Retry this job?</DialogTitle>

				<DialogDescription>
					{target.jobName} (#{target.jobId}) goes back to the waiting list of{" "}
					{describeQueue(target.queue).label} and runs again with the same data.
					If it already did part of its work, that part may run twice.
				</DialogDescription>
			</DialogHeader>

			{retry.isError ? (
				<p className='text-sm text-rose-600'>
					{retry.error instanceof Error
						? retry.error.message
						: "Unable to retry the job"}
				</p>
			) : null}

			<DialogFooter>
				<Button
					type='button'
					variant='outline'
					disabled={retry.isPending}
					onClick={onClose}
				>
					Cancel
				</Button>

				<Button
					type='button'
					disabled={retry.isPending}
					onClick={() =>
						retry.mutate(
							{ queue: target.queue, jobId: target.jobId },
							{ onSuccess: onClose },
						)
					}
				>
					{retry.isPending ? "Retrying…" : "Retry job"}
				</Button>
			</DialogFooter>
		</>
	);
}

export function RetryJobDialog({ target, onOpenChange }: RetryJobDialogProps) {
	return (
		<Dialog open={target !== null} onOpenChange={onOpenChange}>
			<DialogContent className='sm:max-w-md'>
				{target ? (
					<RetryJobForm
						key={`${target.queue}-${target.jobId}`}
						target={target}
						onClose={() => onOpenChange(false)}
					/>
				) : null}
			</DialogContent>
		</Dialog>
	);
}
