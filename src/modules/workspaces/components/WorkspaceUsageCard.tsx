import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatDateRange } from "@/modules/billing/utils/billing-formatters";

import { useAdminWorkspaceUsage } from "../hooks";
import type { AdminWorkspaceUsage, AdminWorkspaceUsageFeature } from "../types";

const METER_LABELS: Record<string, string> = {
	MAX_MEMBERS: "Members",
	MAX_TEAMSPACES: "Teamspaces",
	MAX_STORAGE_MB: "Storage",
	AI_REQUESTS_MONTHLY: "AI requests",
};

const METER_HINTS: Record<string, string> = {
	MAX_MEMBERS: "Includes pending invites",
	AI_REQUESTS_MONTHLY: "This period",
};

const METER_ORDER = Object.keys(METER_LABELS);

function formatMegabytes(megabytes: number): string {
	if (megabytes >= 1024) {
		return `${(megabytes / 1024).toFixed(1)} GB`;
	}

	return `${megabytes.toFixed(1)} MB`;
}

function formatAmount(code: string, value: number): string {
	return code === "MAX_STORAGE_MB"
		? formatMegabytes(value)
		: value.toLocaleString();
}

function progressColor(percent: number): string {
	if (percent >= 100) {
		return "[&>div]:bg-rose-500";
	}

	if (percent >= 80) {
		return "[&>div]:bg-amber-500";
	}

	return "";
}

function Meter({ feature }: { feature: AdminWorkspaceUsageFeature }) {
	const label = METER_LABELS[feature.code] ?? feature.name;
	const limit = Number(feature.limit);
	const usage = feature.usage ?? 0;
	const percent = limit > 0 ? Math.round((usage / limit) * 100) : 100;

	return (
		<div className='min-w-0'>
			<p className='text-xs text-muted-foreground'>{label}</p>
			<p className='mt-1 text-sm'>
				<span className='font-semibold'>
					{formatAmount(feature.code, usage)}
				</span>
				<span className='text-muted-foreground'>
					{" "}
					/ {formatAmount(feature.code, limit)}
				</span>
			</p>
			<Progress
				value={Math.min(percent, 100)}
				className={`mt-2 ${progressColor(percent)}`}
				aria-label={`${label} used of plan limit`}
			/>
			{METER_HINTS[feature.code] ? (
				<p className='mt-1 text-[11px] text-muted-foreground'>
					{METER_HINTS[feature.code]}
				</p>
			) : null}
		</div>
	);
}

function planSummary(usage: AdminWorkspaceUsage): string {
	const publicPage = usage.features.find(
		(feature) => feature.code === "PUBLIC_PAGE",
	);
	const parts = [
		usage.periodStart && usage.periodEnd
			? formatDateRange(usage.periodStart, usage.periodEnd)
			: "No billing period",
	];

	if (publicPage) {
		parts.push(
			publicPage.limit === true
				? "Public pages allowed"
				: "Public pages not allowed",
		);
	}

	return parts.join(" · ");
}

export function WorkspaceUsageCard({ workspaceId }: { workspaceId: string }) {
	const query = useAdminWorkspaceUsage(workspaceId);

	const meters = (query.data?.features ?? [])
		.filter(
			(feature) =>
				METER_ORDER.includes(feature.code) &&
				typeof feature.limit === "number" &&
				feature.usage !== null,
		)
		.sort(
			(a, b) => METER_ORDER.indexOf(a.code) - METER_ORDER.indexOf(b.code),
		);

	return (
		<Card className='py-0 shadow-none'>
			<CardContent className='space-y-4 p-5'>
				{query.isPending ? (
					<p className='text-sm text-muted-foreground'>Loading usage…</p>
				) : query.isError ? (
					<p className='text-sm text-rose-600'>
						{query.error instanceof Error
							? query.error.message
							: "Unable to load usage"}
					</p>
				) : (
					<>
						<div className='flex flex-wrap items-center gap-2 text-sm'>
							<Badge>{query.data.plan.name}</Badge>
							<span className='text-muted-foreground'>
								{planSummary(query.data)}
							</span>
						</div>

						<div className='grid gap-6 sm:grid-cols-2 xl:grid-cols-4'>
							{meters.map((feature) => (
								<Meter key={feature.code} feature={feature} />
							))}
						</div>
					</>
				)}
			</CardContent>
		</Card>
	);
}
