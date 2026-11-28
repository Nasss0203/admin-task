import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	formatCurrency,
	formatNumber,
} from "@/modules/billing/utils/billing-formatters";

import type { AdminAiOverview } from "../types";
import { describeAskStatus, describeCapability } from "../utils/ai-labels";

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
	const capabilityRows = data.byCapability.map((row) => ({
		key: row.capability,
		label: describeCapability(row.capability),
		value: formatNumber(row.total),
		detail: row.failed > 0 ? `${formatNumber(row.failed)} failed` : "No failures",
	}));

	const modelRows = data.byModel.map((row) => ({
		key: `${row.provider}/${row.model}`,
		label: <span className='font-mono text-xs'>{row.model}</span>,
		value: `${formatNumber(row.totalTokens)} tokens`,
		detail: `${row.provider} · ${formatNumber(row.requests)} calls`,
	}));

	const workspaceRows = data.topWorkspaces.map((row) => ({
		key: row.workspaceId ?? "none",
		label: row.workspaceId ? (
			<Link
				to={`/workspaces/${row.workspaceId}`}
				className='underline-offset-4 hover:underline'
			>
				{row.name ?? "Deleted workspace"}
			</Link>
		) : (
			<span className='text-muted-foreground'>No workspace</span>
		),
		value: formatNumber(row.generations),
		detail: `${formatNumber(row.totalTokens)} tokens`,
	}));

	const errorRows = data.topErrors.map((row) => ({
		key: row.errorCode,
		label: <span className='font-mono text-xs'>{row.errorCode}</span>,
		value: formatNumber(row.count),
	}));

	const askRows = data.askEvents.map((row) => ({
		key: row.status,
		label: describeAskStatus(row.status),
		value: formatNumber(row.count),
	}));

	const costRows = data.cost.tracked
		? data.cost.totals.map((row) => ({
				key: row.currency ?? "unknown",
				label: row.currency ?? "Unknown currency",
				value: row.currency
					? formatCurrency(row.amount, row.currency)
					: formatNumber(row.amount),
			}))
		: [];

	return (
		<div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
			<BreakdownCard
				title='By feature'
				description='Requests per AI feature.'
				rows={capabilityRows}
				empty='No requests in this period.'
			/>
			<BreakdownCard
				title='By model'
				description='Tokens recorded per model.'
				rows={modelRows}
				empty='No token usage recorded.'
			/>
			<BreakdownCard
				title='Top workspaces'
				description='The 5 workspaces with the most requests.'
				rows={workspaceRows}
				empty='No workspace used AI in this period.'
			/>
			<BreakdownCard
				title='Top errors'
				description='Error codes of failed requests.'
				rows={errorRows}
				empty='No errors in this period.'
			/>
			<BreakdownCard
				title='Ask AI outcomes'
				description='How Ask AI requests were handled.'
				rows={askRows}
				empty='No Ask AI requests in this period.'
			/>
			<BreakdownCard
				title='Estimated cost'
				description='Summed from the cost the provider reported.'
				rows={costRows}
				empty='Not tracked: the current models do not report a cost.'
			/>
		</div>
	);
}
