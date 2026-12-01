import { LoaderCircle, RefreshCw } from "lucide-react";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";
import { useAdminAccess } from "@/modules/auth/hooks";
import { PageHeader } from "@/shared/components/PageHeader";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { JobFailuresTable } from "../components/JobFailuresTable";
import { JobQueuesTable } from "../components/JobQueuesTable";
import { JobSummaryCards } from "../components/JobSummaryCards";
import { useAdminJobQueues } from "../hooks";

function usePageHeader() {
	const t = useTranslations("jobs");
	const tNav = useTranslations("navigation");

	return {
		eyebrow: tNav("groups.operations"),
		title: tNav("items.jobs"),
		description: t("description"),
	};
}

function JobsContent() {
	const t = useTranslations("jobs");
	const format = useFormat();
	const errorText = useApiErrorMessage();
	const pageHeader = usePageHeader();
	const queues = useAdminJobQueues();

	return (
		<div className='space-y-6'>
			<PageHeader
				{...pageHeader}
				actions={
					<>
						{queues.data ? (
							<span className='text-xs text-muted-foreground'>
								{t("checked", { time: format.dateTime(queues.data.checkedAt) })}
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
							{t("refresh")}
						</Button>
					</>
				}
			/>

			{queues.isError ? (
				<Card className='py-0 shadow-none'>
					<CardContent className='p-10 text-center text-sm text-rose-600'>
						{errorText(queues.error, t("loadFailed"))}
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
	const t = useTranslations("jobs");
	const tCommon = useTranslations("common");
	const pageHeader = usePageHeader();
	const access = useAdminAccess();
	const canRead =
		access.data?.permissions.includes(ADMIN_PERMISSIONS.JOBS_READ) ?? false;

	if (access.isPending || !canRead) {
		return (
			<div className='space-y-6'>
				<PageHeader {...pageHeader} />

				<Card className='py-0 shadow-none'>
					<CardContent className='p-10 text-center text-sm text-muted-foreground'>
						{access.isPending ? tCommon("loading") : t("noPermission")}
					</CardContent>
				</Card>
			</div>
		);
	}

	return <JobsContent />;
}
