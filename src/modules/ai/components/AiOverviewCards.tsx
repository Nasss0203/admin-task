import { Bot, CircleCheck, Coins, TriangleAlert } from "lucide-react";

import { formatNumber } from "@/modules/billing/utils/billing-formatters";
import { StatCard } from "@/shared/components/StatCard";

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
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			label: "Success rate",
			value: formatRate(generations?.successRate),
			detail:
				finished === undefined
					? ""
					: `${count(generations?.succeeded)} of ${formatNumber(finished)} finished`,
			icon: CircleCheck,
			iconClassName: "bg-emerald-50 text-emerald-600",
		},
		{
			label: "Tokens used",
			value: count(data?.tokens.total),
			detail: data
				? `${formatNumber(data.tokens.prompt)} prompt · ${formatNumber(data.tokens.completion)} completion`
				: "",
			icon: Coins,
			iconClassName: "bg-violet-50 text-violet-600",
		},
		{
			label: "Failed requests",
			value: count(generations?.failed),
			detail: data?.topErrors[0]
				? `Most common: ${data.topErrors[0].errorCode}`
				: "No errors",
			icon: TriangleAlert,
			iconClassName: "bg-rose-50 text-rose-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
			{metrics.map((metric) => (
				<StatCard key={metric.label} {...metric} />
			))}
		</div>
	);
}
