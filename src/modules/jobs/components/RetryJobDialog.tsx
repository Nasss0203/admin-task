import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";

import { useRetryAdminFailedJob } from "../hooks";
import { useDescribeQueue } from "../utils/use-queue-label";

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
	const t = useTranslations("jobs.retry");
	const tCommon = useTranslations("common");
	const errorText = useApiErrorMessage();
	const describeQueue = useDescribeQueue();
	const retry = useRetryAdminFailedJob();

	return (
		<>
			<DialogHeader>
				<DialogTitle>{t("title")}</DialogTitle>

				<DialogDescription>
					{t("description", {
						job: target.jobName,
						id: target.jobId,
						queue: describeQueue(target.queue).label,
					})}
				</DialogDescription>
			</DialogHeader>

			{retry.isError ? (
				<p className='text-sm text-rose-600'>
					{errorText(retry.error, t("failed"))}
				</p>
			) : null}

			<DialogFooter>
				<Button
					type='button'
					variant='outline'
					disabled={retry.isPending}
					onClick={onClose}
				>
					{tCommon("cancel")}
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
					{retry.isPending ? t("retrying") : t("confirm")}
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
