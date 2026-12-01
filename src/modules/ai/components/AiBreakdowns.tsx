import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useTranslations } from "use-intl";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useFormat } from "@/i18n/use-format";

import type { AdminAiOverview } from "../types";
import { useAiLabels } from "../utils/use-ai-labels";

interface BreakdownRow {
	key: string;
	label: ReactNode;
	value: string;
	detail?: string;
}

function BreakdownCard({
	title,
	description,
	rows,
	empty,
}: {
	title: string;
	description: string;
	rows: BreakdownRow[];
	empty: string;
}) {
	return (
		<Card className='gap-0 py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<CardTitle className='text-sm'>{title}</CardTitle>
				<CardDescription>{description}</CardDescription>
			</CardHeader>

			<CardContent className='p-0'>
				{rows.length === 0 ? (
					<p className='p-5 text-sm text-muted-foreground'>{empty}</p>
				) : (
					<ul className='divide-y'>
						{rows.map((row) => (
							<li key={row.key} className='flex items-center justify-between gap-3 px-5 py-3'>
								<div className='min-w-0 text-sm'>
									<div className='truncate'>{row.label}</div>
									{row.detail ? (
										<p className='mt-0.5 text-xs text-muted-foreground'>{row.detail}</p>
									) : null}
								</div>
								<span className='shrink-0 text-sm font-medium tabular-nums'>{row.value}</span>
							</li>
						))}
					</ul>
				)}
			</CardContent>
		</Card>
	);
}

export function AiBreakdowns({ data }: { data: AdminAiOverview }) {
	const t = useTranslations("ai.breakdowns");
	const format = useFormat();
	const labels = useAiLabels();

	const capabilityRows = data.byCapability.map((row) => ({
		key: row.capability,
		label: labels.capability(row.capability),
		value: format.number(row.total),
		detail: row.failed > 0 ? t("failedCount", { count: row.failed }) : t("noFailures"),
	}));

	const modelRows = data.byModel.map((row) => ({
		key: `${row.provider}/${row.model}`,
		label: <span className='font-mono text-xs'>{row.model}</span>,
		value: t("tokens", { count: row.totalTokens }),
		detail: t("providerCalls", { provider: row.provider, count: row.requests }),
	}));

	const workspaceRows = data.topWorkspaces.map((row) => ({
		key: row.workspaceId ?? "none",
		label: row.workspaceId ? (
			<Link
				to={`/workspaces/${row.workspaceId}`}
				className='underline-offset-4 hover:underline'
			>
				{row.name ?? t("deletedWorkspace")}
			</Link>
		) : (
			<span className='text-muted-foreground'>{t("noWorkspace")}</span>
		),
		value: format.number(row.generations),
		detail: t("tokens", { count: row.totalTokens }),
	}));

	const errorRows = data.topErrors.map((row) => ({
		key: row.errorCode,
		label: <span className='font-mono text-xs'>{row.errorCode}</span>,
		value: format.number(row.count),
	}));

	const askRows = data.askEvents.map((row) => ({
		key: row.status,
		label: labels.askStatus(row.status),
		value: format.number(row.count),
	}));

	const costRows = data.cost.tracked
		? data.cost.totals.map((row) => ({
				key: row.currency ?? "unknown",
				label: row.currency ?? t("unknownCurrency"),
				value: row.currency
					? format.currency(row.amount, row.currency)
					: format.number(row.amount),
			}))
		: [];

	return (
		<div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
			<BreakdownCard
				title={t("byFeature.title")}
				description={t("byFeature.description")}
				rows={capabilityRows}
				empty={t("byFeature.empty")}
			/>
			<BreakdownCard
				title={t("byModel.title")}
				description={t("byModel.description")}
				rows={modelRows}
				empty={t("byModel.empty")}
			/>
			<BreakdownCard
				title={t("topWorkspaces.title")}
				description={t("topWorkspaces.description")}
				rows={workspaceRows}
				empty={t("topWorkspaces.empty")}
			/>
			<BreakdownCard
				title={t("topErrors.title")}
				description={t("topErrors.description")}
				rows={errorRows}
				empty={t("topErrors.empty")}
			/>
			<BreakdownCard
				title={t("ask.title")}
				description={t("ask.description")}
				rows={askRows}
				empty={t("ask.empty")}
			/>
			<BreakdownCard
				title={t("cost.title")}
				description={t("cost.description")}
				rows={costRows}
				empty={t("cost.empty")}
			/>
		</div>
	);
}
