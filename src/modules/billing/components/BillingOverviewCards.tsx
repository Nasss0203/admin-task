import {
	CircleDollarSign,
	Clock3,
	CreditCard,
	TriangleAlert,
} from "lucide-react";

import { StatCard } from "@/shared/components/StatCard";

import type { AdminBillingOverview } from "../types";
import {
	formatCompactCurrency,
	formatCurrency,
	formatNumber,
} from "../utils/billing-formatters";

interface BillingOverviewCardsProps {
	data?: AdminBillingOverview;
	isLoading: boolean;
}

export function BillingOverviewCards({
	data,
	isLoading,
}: BillingOverviewCardsProps) {
	const metrics = [
		{
			label: "Paid revenue this month",
			value: data
				? formatCompactCurrency(data.paidRevenueThisMonth, data.currency)
				: "—",
			valueTitle: data
				? formatCurrency(data.paidRevenueThisMonth, data.currency)
				: undefined,
			detail: "Revenue from paid payment orders",
			icon: CircleDollarSign,
			iconClassName: "bg-emerald-50 text-emerald-600",
		},
		{
			label: "Active subscriptions",
			value: data ? formatNumber(data.activeSubscriptions) : "—",
			detail: "Currently active workspace plans",
			icon: CreditCard,
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			label: "Pending payments",
			value: data ? formatNumber(data.pendingPayments) : "—",
			detail: "Pending orders that have not expired",
			icon: Clock3,
			iconClassName: "bg-violet-50 text-violet-600",
		},
		{
			label: "Failed or expired",
			value: data ? formatNumber(data.failedOrExpiredPayments) : "—",
			detail: data
				? `${formatNumber(data.failedWebhookEvents)} failed webhook events`
				: "Payment and webhook health",
			icon: TriangleAlert,
			iconClassName: "bg-rose-50 text-rose-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
			{metrics.map((metric) => (
				<StatCard key={metric.label} {...metric} isLoading={isLoading} />
			))}
		</div>
	);
}
