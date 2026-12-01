import { Bot, CircleCheck, Coins, TriangleAlert } from "lucide-react";
import { useTranslations } from "use-intl";

import { useFormat } from "@/i18n/use-format";
import { StatCard } from "@/shared/components/StatCard";

import type { AdminAiOverview } from "../types";

export function AiOverviewCards({ data }: { data: AdminAiOverview | undefined }) {
	const t = useTranslations("ai.overview");
	const format = useFormat();
	const count = (value: number | undefined) =>
		value === undefined ? "—" : format.number(value);
	const rate = (value: number | null | undefined) =>
		value === null || value === undefined ? "—" : format.percent(value * 100, 1);

	const generations = data?.generations;
	const finished = generations
		? generations.total - generations.processing
		: undefined;

	const metrics = [
		{
			id: "requests",
			label: t("requests"),
			value: count(generations?.total),
			detail: generations?.processing
				? t("processing", { count: generations.processing })
				: t("requestsHint"),
			icon: Bot,
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			id: "successRate",
			label: t("successRate"),
			value: rate(generations?.successRate),
			detail:
				finished === undefined
					? ""
					: t("succeededOf", {
							succeeded: count(generations?.succeeded),
							finished,
						}),
			icon: CircleCheck,
			iconClassName: "bg-emerald-50 text-emerald-600",
		},
		{
			id: "tokens",
			label: t("tokens"),
			value: count(data?.tokens.total),
			detail: data
				? t("tokenSplit", {
						prompt: data.tokens.prompt,
						completion: data.tokens.completion,
					})
				: "",
			icon: Coins,
			iconClassName: "bg-violet-50 text-violet-600",
		},
		{
			id: "failed",
			label: t("failed"),
			value: count(generations?.failed),
			detail: data?.topErrors[0]
				? t("mostCommon", { code: data.topErrors[0].errorCode })
				: t("noErrors"),
			icon: TriangleAlert,
			iconClassName: "bg-rose-50 text-rose-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
			{metrics.map(({ id, ...metric }) => (
				<StatCard key={id} {...metric} />
			))}
		</div>
	);
}
