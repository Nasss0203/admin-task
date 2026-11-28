import { useSearchParams } from "react-router-dom";

import { Card, CardContent } from "@/components/ui/card";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useAdminAccess } from "@/modules/auth/hooks";
import { PageHeader } from "@/shared/components/PageHeader";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { AiBreakdowns } from "../components/AiBreakdowns";
import { AiDailyChart } from "../components/AiDailyChart";
import { AiGenerationsTable } from "../components/AiGenerationsTable";
import { AiOverviewCards } from "../components/AiOverviewCards";
import { useAdminAiOverview } from "../hooks";
import { AI_PERIOD_DAYS, type AiPeriodDays } from "../types";

const DEFAULT_DAYS: AiPeriodDays = 30;

function toPeriodDays(value: string | null): AiPeriodDays {
	const days = Number(value);
	return AI_PERIOD_DAYS.includes(days as AiPeriodDays)
		? (days as AiPeriodDays)
		: DEFAULT_DAYS;
}

function AiOperationsContent() {
	const [searchParams, setSearchParams] = useSearchParams();
	const days = toPeriodDays(searchParams.get("days"));
	const overview = useAdminAiOverview(days);

	function changeDays(value: string) {
		setSearchParams(Number(value) === DEFAULT_DAYS ? {} : { days: value });
	}

	return (
		<div className='space-y-4'>
			<div className='flex flex-wrap items-center gap-3'>
				<Select value={String(days)} onValueChange={changeDays}>
					<SelectTrigger className='w-40' aria-label='Period'>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						{AI_PERIOD_DAYS.map((value) => (
							<SelectItem key={value} value={String(value)}>
								Last {value} days
							</SelectItem>
						))}
					</SelectContent>
				</Select>

				{overview.data ? (
					<span className='text-sm text-muted-foreground'>
						Since{" "}
						{new Date(overview.data.since).toLocaleDateString("en-GB", {
							day: "numeric",
							month: "short",
							year: "numeric",
							timeZone: "UTC",
						})}{" "}
						(UTC)
					</span>
				) : null}

				{overview.isFetching ? (
					<span className='text-xs text-muted-foreground'>Updating…</span>
				) : null}
			</div>

			{overview.isError ? (
				<Card className='py-0 shadow-none'>
					<CardContent className='p-10 text-center text-sm text-rose-600'>
						{overview.error instanceof Error
							? overview.error.message
							: "Unable to load AI statistics"}
					</CardContent>
				</Card>
			) : (
				<>
					<AiOverviewCards data={overview.data} />

					{overview.data ? (
						<>
							<AiDailyChart days={overview.data.byDay} />
							<AiBreakdowns data={overview.data} />
						</>
					) : null}
				</>
			)}

			<AiGenerationsTable
				key={days}
				days={days}
				capabilities={overview.data?.byCapability.map((row) => row.capability) ?? []}
			/>
		</div>
	);
}

export function AiOperationsPage() {
	const access = useAdminAccess();
	const canRead =
		access.data?.permissions.includes(ADMIN_PERMISSIONS.AI_READ) ?? false;

	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow='SaaS & operations'
				title='AI operations'
				description='How often AI features ran, how many tokens they used and why they failed. Prompt and answer content is never shown.'
			/>

			{access.isPending || !canRead ? (
				<Card className='py-0 shadow-none'>
					<CardContent className='p-10 text-center text-sm text-muted-foreground'>
						{access.isPending
							? "Loading…"
							: "You don't have permission to view AI statistics."}
					</CardContent>
				</Card>
			) : (
				<AiOperationsContent />
			)}
		</div>
	);
}
