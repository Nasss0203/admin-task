import { Bell, MailCheck, MessageSquareWarning, Users } from "lucide-react";
import { useTranslations } from "use-intl";

import { useFormat } from "@/i18n/use-format";
import { StatCard } from "@/shared/components/StatCard";

import type { AdminNotificationOverview } from "../types";

export function NotificationOverviewCards({
	data,
}: {
	data: AdminNotificationOverview | undefined;
}) {
	const t = useTranslations("notifications.overview");
	const format = useFormat();
	const count = (value: number | undefined) =>
		value === undefined ? "—" : format.number(value);
	const rate = (value: number | null | undefined) =>
		value === null || value === undefined ? "—" : format.percent(value * 100, 1);

	const notifications = data?.notifications;

	const metrics = [
		{
			id: "sent",
			label: t("sent"),
			value: count(notifications?.total),
			detail: notifications
				? t("archived", { count: notifications.archived })
				: "",
			icon: Bell,
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			id: "readRate",
			label: t("readRate"),
			value: rate(notifications?.readRate),
			detail: notifications
				? t("readUnread", { read: notifications.read, unread: notifications.unread })
				: "",
			icon: MailCheck,
			iconClassName: "bg-emerald-50 text-emerald-600",
		},
		{
			id: "receivers",
			label: t("receivers"),
			value: count(notifications?.receivers),
			detail: t("receiversHint"),
			icon: Users,
			iconClassName: "bg-violet-50 text-violet-600",
		},
		{
			id: "slackFailures",
			label: t("slackFailures"),
			value: count(data?.slack.failed),
			detail: data ? t("slackTotal", { count: data.slack.total }) : "",
			icon: MessageSquareWarning,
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
