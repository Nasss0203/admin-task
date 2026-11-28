import { BadgeDollarSign, LayoutTemplate, Send, ShoppingBag } from "lucide-react";

import {
	formatCompactCurrency,
	formatCurrency,
	formatNumber,
} from "@/modules/billing/utils/billing-formatters";
import { StatCard } from "@/shared/components/StatCard";

import { useAdminTemplatesOverview } from "../hooks";

export function MarketplaceTemplatesOverviewCards() {
	const { data } = useAdminTemplatesOverview();

	const count = (value: number | undefined) =>
		value === undefined ? "—" : formatNumber(value);

	const metrics = [
		{
			label: "Listings",
			value: count(data?.listings),
			detail: data ? `${formatNumber(data.draft)} draft` : "",
			icon: LayoutTemplate,
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			label: "Published",
			value: count(data?.published),
			detail: "Visible on the marketplace",
			icon: Send,
			iconClassName: "bg-emerald-50 text-emerald-600",
		},
		{
			label: "Paid",
			value: count(data?.paid),
			detail: data ? `${formatNumber(data.free)} free` : "",
			icon: BadgeDollarSign,
			iconClassName: "bg-amber-50 text-amber-600",
		},
		{
			label: "Total sales",
			value: data ? formatCompactCurrency(data.grossSales, data.currency) : "—",
			valueTitle: data ? formatCurrency(data.grossSales, data.currency) : undefined,
			detail: "Paid purchases, all time",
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
