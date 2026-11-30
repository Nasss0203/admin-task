import { useTranslations } from "use-intl";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { codeLabel } from "@/i18n/code-label";
import type { Formatters } from "@/i18n/format";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";

import { useAdminWorkspaceUsage } from "../hooks";
import type { AdminWorkspaceUsage, AdminWorkspaceUsageFeature } from "../types";

const METER_CODES = [
	"MAX_MEMBERS",
	"MAX_TEAMSPACES",
	"MAX_STORAGE_MB",
	"AI_REQUESTS_MONTHLY",
] as const;

const METER_HINT_CODES = ["MAX_MEMBERS", "AI_REQUESTS_MONTHLY"] as const;

const METER_ORDER: readonly string[] = METER_CODES;

function formatAmount(format: Formatters, code: string, value: number): string {
	return code === "MAX_STORAGE_MB"
		? format.megabytes(value)
		: format.number(value);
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
	const t = useTranslations("workspaces.usage");
	const format = useFormat();
	const label = codeLabel(
		METER_CODES,
		feature.code,
		(code) => t(`meters.${code}`),
		feature.name,
	);
	const hint = codeLabel(
		METER_HINT_CODES,
		feature.code,
		(code) => t(`hints.${code}`),
		"",
	);
	const limit = Number(feature.limit);
	const usage = feature.usage ?? 0;
	const percent = limit > 0 ? Math.round((usage / limit) * 100) : 100;

	return (
		<div className='min-w-0'>
			<p className='text-xs text-muted-foreground'>{label}</p>
			<p className='mt-1 text-sm'>
				<span className='font-semibold'>
					{formatAmount(format, feature.code, usage)}
				</span>
				<span className='text-muted-foreground'>
					{" "}
					/ {formatAmount(format, feature.code, limit)}
				</span>
			</p>
			<Progress
				value={Math.min(percent, 100)}
				className={`mt-2 ${progressColor(percent)}`}
				aria-label={t("usedOfLimit", { label })}
			/>
			{hint ? (
				<p className='mt-1 text-[11px] text-muted-foreground'>
					{hint}
				</p>
			) : null}
		</div>
	);
}

function planSummary(
	usage: AdminWorkspaceUsage,
	t: ReturnType<typeof useTranslations<"workspaces.usage">>,
	format: Formatters,
): string {
	const publicPage = usage.features.find(
		(feature) => feature.code === "PUBLIC_PAGE",
	);
	const parts = [
		usage.periodStart && usage.periodEnd
			? format.dateRange(usage.periodStart, usage.periodEnd)
			: t("noPeriod"),
	];

	if (publicPage) {
		parts.push(
			publicPage.limit === true
				? t("publicPagesAllowed")
				: t("publicPagesNotAllowed"),
		);
	}

	return parts.join(" · ");
}

export function WorkspaceUsageCard({ workspaceId }: { workspaceId: string }) {
	const query = useAdminWorkspaceUsage(workspaceId);
	const t = useTranslations("workspaces.usage");
	const format = useFormat();
	const errorText = useApiErrorMessage();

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
					<p className='text-sm text-muted-foreground'>{t("loading")}</p>
				) : query.isError ? (
					<p className='text-sm text-rose-600'>
						{errorText(query.error, t("loadError"))}
					</p>
				) : (
					<>
						<div className='flex flex-wrap items-center gap-2 text-sm'>
							<Badge>{query.data.plan.name}</Badge>
							<span className='text-muted-foreground'>
								{planSummary(query.data, t, format)}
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
