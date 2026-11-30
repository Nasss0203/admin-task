import {
	CircleDollarSign,
	Clock3,
	CreditCard,
	TriangleAlert,
} from "lucide-react";
import { useTranslations } from "use-intl";

import { useFormat } from "@/i18n/use-format";
import { StatCard } from "@/shared/components/StatCard";

import type { AdminBillingOverview } from "../types";

interface BillingOverviewCardsProps {
	data?: AdminBillingOverview;
	isLoading: boolean;
}

export function BillingOverviewCards({
	data,
	isLoading,
}: BillingOverviewCardsProps) {
	const t = useTranslations("billing.overview");
	const format = useFormat();
	const metrics = [
		{
			id: "revenue",
			label: t("revenue"),
			value: data
				? format.compactCurrency(data.paidRevenueThisMonth, data.currency)
				: "—",
			valueTitle: data
				? format.currency(data.paidRevenueThisMonth, data.currency)
				: undefined,
			detail: t("revenueHint"),
			icon: CircleDollarSign,
			iconClassName: "bg-emerald-50 text-emerald-600",
		},
		{
			id: "subscriptions",
			label: t("subscriptions"),
			value: data ? format.number(data.activeSubscriptions) : "—",
			detail: t("subscriptionsHint"),
			icon: CreditCard,
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			id: "pending",
			label: t("pending"),
			value: data ? format.number(data.pendingPayments) : "—",
			detail: t("pendingHint"),
			icon: Clock3,
			iconClassName: "bg-violet-50 text-violet-600",
		},
		{
			id: "failed",
			label: t("failed"),
			value: data ? format.number(data.failedOrExpiredPayments) : "—",
			detail: data
				? t("failedWebhooks", { count: data.failedWebhookEvents })
				: t("failedHint"),
			icon: TriangleAlert,
			iconClassName: "bg-rose-50 text-rose-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
			{metrics.map(({ id, ...metric }) => (
				<StatCard key={id} {...metric} isLoading={isLoading} />
			))}
		</div>
	);
}
