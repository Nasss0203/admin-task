import { Bell, MailCheck, MessageSquareWarning, Users } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { formatNumber } from "@/modules/billing/utils/billing-formatters";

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
			color: "bg-blue-50 text-blue-600",
		},
		{
			label: "Read rate",
			value: formatRate(notifications?.readRate),
			detail: notifications
				? `${formatNumber(notifications.read)} read · ${formatNumber(notifications.unread)} unread`
				: "",
			icon: MailCheck,
			color: "bg-emerald-50 text-emerald-600",
		},
		{
			label: "Receivers",
			value: count(notifications?.receivers),
			detail: "Users who got at least one notification",
			icon: Users,
			color: "bg-violet-50 text-violet-600",
		},
		{
			label: "Slack delivery failures",
			value: count(data?.slack.failed),
			detail: data ? `${formatNumber(data.slack.total)} Slack deliveries` : "",
			icon: MessageSquareWarning,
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
