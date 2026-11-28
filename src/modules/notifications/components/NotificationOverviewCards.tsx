import { Bell, MailCheck, MessageSquareWarning, Users } from "lucide-react";

import { formatNumber } from "@/modules/billing/utils/billing-formatters";
import { StatCard } from "@/shared/components/StatCard";

import type { AdminNotificationOverview } from "../types";

function formatRate(rate: number | null | undefined): string {
	if (rate === null || rate === undefined) return "—";
	return `${(rate * 100).toFixed(1)}%`;
}

export function NotificationOverviewCards({
	data,
}: {
	data: AdminNotificationOverview | undefined;
}) {
	const count = (value: number | undefined) =>
		value === undefined ? "—" : formatNumber(value);

	const notifications = data?.notifications;

	const metrics = [
		{
			label: "Notifications sent",
			value: count(notifications?.total),
			detail: notifications
				? `${formatNumber(notifications.archived)} archived by receivers`
				: "",
			icon: Bell,
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			label: "Read rate",
			value: formatRate(notifications?.readRate),
			detail: notifications
				? `${formatNumber(notifications.read)} read · ${formatNumber(notifications.unread)} unread`
				: "",
			icon: MailCheck,
			iconClassName: "bg-emerald-50 text-emerald-600",
		},
		{
			label: "Receivers",
			value: count(notifications?.receivers),
			detail: "Users who got at least one notification",
			icon: Users,
			iconClassName: "bg-violet-50 text-violet-600",
		},
		{
			label: "Slack delivery failures",
			value: count(data?.slack.failed),
			detail: data ? `${formatNumber(data.slack.total)} Slack deliveries` : "",
			icon: MessageSquareWarning,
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
