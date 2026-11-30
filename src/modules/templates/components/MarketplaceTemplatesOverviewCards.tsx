import { BadgeDollarSign, LayoutTemplate, Send, ShoppingBag } from "lucide-react";
import { useTranslations } from "use-intl";

import { useFormat } from "@/i18n/use-format";
import { StatCard } from "@/shared/components/StatCard";

import { useAdminTemplatesOverview } from "../hooks";

export function MarketplaceTemplatesOverviewCards() {
	const t = useTranslations("templates.overview");
	const format = useFormat();
	const { data } = useAdminTemplatesOverview();

	const count = (value: number | undefined) =>
		value === undefined ? "—" : format.number(value);

	const metrics = [
		{
			label: t("listings"),
			value: count(data?.listings),
			detail: data ? t("draftCount", { count: data.draft }) : "",
			icon: LayoutTemplate,
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			label: t("published"),
			value: count(data?.published),
			detail: t("publishedDetail"),
			icon: Send,
			iconClassName: "bg-emerald-50 text-emerald-600",
		},
		{
			label: t("paid"),
			value: count(data?.paid),
			detail: data ? t("freeCount", { count: data.free }) : "",
			icon: BadgeDollarSign,
			iconClassName: "bg-amber-50 text-amber-600",
		},
		{
			label: t("totalSales"),
			value: data ? format.compactCurrency(data.grossSales, data.currency) : "—",
			valueTitle: data ? format.currency(data.grossSales, data.currency) : undefined,
			detail: t("totalSalesDetail"),
			icon: ShoppingBag,
			iconClassName: "bg-violet-50 text-violet-600",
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
