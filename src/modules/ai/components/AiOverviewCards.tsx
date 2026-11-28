import { Bot, CircleCheck, Coins, TriangleAlert } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { formatNumber } from "@/modules/billing/utils/billing-formatters";

import type { AdminAiOverview } from "../types";

function formatRate(rate: number | null | undefined): string {
	if (rate === null || rate === undefined) return "—";
	return `${(rate * 100).toFixed(1)}%`;
}

export function AiOverviewCards({ data }: { data: AdminAiOverview | undefined }) {
	const count = (value: number | undefined) =>
		value === undefined ? "—" : formatNumber(value);

	const generations = data?.generations;
	const finished = generations
		? generations.total - generations.processing
		: undefined;

	const metrics = [
		{
			label: "AI requests",
			value: count(generations?.total),
			detail: generations?.processing
				? `${formatNumber(generations.processing)} still processing`
				: "Generations started in this period",
			icon: Bot,
			color: "bg-blue-50 text-blue-600",
		},
		{
			label: "Success rate",
			value: formatRate(generations?.successRate),
			detail:
				finished === undefined
					? ""
					: `${count(generations?.succeeded)} of ${formatNumber(finished)} finished`,
			icon: CircleCheck,
			color: "bg-emerald-50 text-emerald-600",
		},
		{
			label: "Tokens used",
			value: count(data?.tokens.total),
			detail: data
				? `${formatNumber(data.tokens.prompt)} prompt · ${formatNumber(data.tokens.completion)} completion`
				: "",
			icon: Coins,
			color: "bg-violet-50 text-violet-600",
		},
		{
			label: "Failed requests",
			value: count(generations?.failed),
			detail: data?.topErrors[0]
				? `Most common: ${data.topErrors[0].errorCode}`
				: "No errors",
			icon: TriangleAlert,
			color: "bg-rose-50 text-rose-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
			{metrics.map(({ label, value, detail, icon: Icon, color }) => (
				<Card key={label} className='py-0 shadow-none'>
					<CardContent className='flex items-start gap-4 p-5'>
						<div className={`grid size-10 shrink-0 place-items-center rounded-xl ${color}`}>
							<Icon className='size-[18px]' />
						</div>

						<div className='min-w-0'>
							<p className='text-xs text-muted-foreground'>{label}</p>
							<p className='mt-1 text-xl font-semibold'>{value}</p>
							{detail ? (
								<p className='mt-1 truncate text-xs text-muted-foreground' title={detail}>
									{detail}
								</p>
							) : null}
						</div>
					</CardContent>
				</Card>
			))}
		</div>
	);
}
