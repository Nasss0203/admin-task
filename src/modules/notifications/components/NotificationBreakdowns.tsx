import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useTranslations } from "use-intl";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useFormat } from "@/i18n/use-format";

import type { AdminNotificationOverview } from "../types";
import { useNotificationLabels } from "../utils/use-notification-labels";

interface BreakdownRow {
	key: string;
	label: ReactNode;
	value: string;
	detail?: string;
}

function BreakdownCard({
	title,
	description,
	rows,
	empty,
}: {
	title: string;
	description: string;
	rows: BreakdownRow[];
	empty: string;
}) {
	return (
		<Card className='gap-0 py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<CardTitle className='text-sm'>{title}</CardTitle>
				<CardDescription>{description}</CardDescription>
			</CardHeader>

			<CardContent className='p-0'>
				{rows.length === 0 ? (
					<p className='p-5 text-sm text-muted-foreground'>{empty}</p>
				) : (
					<ul className='divide-y'>
						{rows.map((row) => (
							<li key={row.key} className='flex items-center justify-between gap-3 px-5 py-3'>
								<div className='min-w-0 text-sm'>
									<div className='truncate'>{row.label}</div>
									{row.detail ? (
										<p className='mt-0.5 text-xs text-muted-foreground'>{row.detail}</p>
									) : null}
								</div>
								<span className='shrink-0 text-sm font-medium tabular-nums'>{row.value}</span>
							</li>
						))}
					</ul>
				)}
			</CardContent>
		</Card>
	);
}

export function NotificationBreakdowns({
	data,
}: {
	data: AdminNotificationOverview;
}) {
	const t = useTranslations("notifications.breakdowns");
	const format = useFormat();
	const labels = useNotificationLabels();

	const typeRows = data.byType.map((row) => ({
		key: row.type,
		label: labels.type(row.type),
		value: format.number(row.total),
		detail: t("readOfType", { count: row.read, type: row.type }),
	}));

	const senderRows = data.bySender.map((row) => ({
		key: row.senderType,
		label: labels.sender(row.senderType),
		value: format.number(row.total),
	}));

	const workspaceRows = data.topWorkspaces.map((row) => ({
		key: row.workspaceId ?? "none",
		label: row.workspaceId ? (
			<Link
				to={`/workspaces/${row.workspaceId}`}
				className='underline-offset-4 hover:underline'
			>
				{row.name ?? t("deletedWorkspace")}
			</Link>
		) : (
			<span className='text-muted-foreground'>{t("noWorkspace")}</span>
		),
		value: format.number(row.total),
	}));

	const slackStatusRows = data.slack.byStatus.map((row) => ({
		key: row.status,
		label: labels.slackStatus(row.status),
		value: format.number(row.count),
	}));

	const slackFailureRows = data.slack.recentFailures.map((row, index) => ({
		key: `${row.createdAt}-${index}`,
		label: (
			<span className='font-mono text-xs'>{row.error ?? t("unknownError")}</span>
		),
		value: t("tries", { count: row.attempts }),
		detail: `${labels.type(row.notificationType)} · ${format.dateTime(row.createdAt)}`,
	}));

	return (
		<div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
			<BreakdownCard
				title={t("byType.title")}
				description={t("byType.description")}
				rows={typeRows}
				empty={t("emptyPeriod")}
			/>
			<BreakdownCard
				title={t("bySender.title")}
				description={t("bySender.description")}
				rows={senderRows}
				empty={t("emptyPeriod")}
			/>
			<BreakdownCard
				title={t("topWorkspaces.title")}
				description={t("topWorkspaces.description")}
				rows={workspaceRows}
				empty={t("emptyPeriod")}
			/>
			<BreakdownCard
				title={t("slack.title")}
				description={t("slack.description")}
				rows={slackStatusRows}
				empty={t("slack.empty")}
			/>
			<BreakdownCard
				title={t("slackFailures.title")}
				description={t("slackFailures.description")}
				rows={slackFailureRows}
				empty={t("slackFailures.empty")}
			/>
			<BreakdownCard
				title={t("email.title")}
				description={t("email.description")}
				rows={[]}
				empty={t("email.empty")}
			/>
		</div>
	);
}
