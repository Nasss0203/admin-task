import { BadgeDollarSign, LayoutTemplate, Send, ShoppingBag } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import {
	formatCurrency,
	formatNumber,
} from "@/modules/billing/utils/billing-formatters";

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
			color: "bg-blue-50 text-blue-600",
		},
		{
			label: "Published",
			value: count(data?.published),
			detail: "Visible on the marketplace",
			icon: Send,
			color: "bg-emerald-50 text-emerald-600",
		},
		{
			label: "Paid",
			value: count(data?.paid),
			detail: data ? `${formatNumber(data.free)} free` : "",
			icon: BadgeDollarSign,
			color: "bg-amber-50 text-amber-600",
		},
		{
			label: "Total sales",
			value: data ? formatCurrency(data.grossSales, data.currency) : "—",
			detail: "Paid purchases, all time",
			icon: ShoppingBag,
			color: "bg-violet-50 text-violet-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
			{metrics.map(({ label, value, detail, icon: Icon, color }) => (
				<Card key={label} className='py-0 shadow-none'>
					<CardContent className='flex items-center gap-4 p-5'>
						<div className={`grid size-10 place-items-center rounded-xl ${color}`}>
							<Icon className='size-[18px]' />
						</div>

						<div className='min-w-0'>
							<p className='text-xs text-muted-foreground'>{label}</p>
							<p className='mt-1 truncate text-xl font-semibold'>{value}</p>
							<p className='mt-0.5 text-xs text-muted-foreground'>{detail}</p>
						</div>
					</CardContent>
				</Card>
			))}
		</div>
	);
}
