import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { formatNumber } from "@/modules/billing/utils/billing-formatters";

import type { AdminNotificationOverview } from "../types";
import { describeNotificationType } from "../utils/notification-labels";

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

const SENDER_LABELS: Record<string, string> = {
	USER: "Sent by a user",
	SYSTEM: "Sent by the system",
};

const SLACK_STATUS_LABELS: Record<string, string> = {
	SENT: "Delivered",
	FAILED: "Failed",
};

export function NotificationBreakdowns({
	data,
}: {
	data: AdminNotificationOverview;
}) {
	const typeRows = data.byType.map((row) => ({
		key: row.type,
		label: describeNotificationType(row.type),
		value: formatNumber(row.total),
		detail: `${formatNumber(row.read)} read · ${row.type}`,
	}));

	const senderRows = data.bySender.map((row) => ({
		key: row.senderType,
		label: SENDER_LABELS[row.senderType] ?? row.senderType,
		value: formatNumber(row.total),
	}));

	const workspaceRows = data.topWorkspaces.map((row) => ({
		key: row.workspaceId ?? "none",
		label: row.workspaceId ? (
			<Link
				to={`/workspaces/${row.workspaceId}`}
				className='underline-offset-4 hover:underline'
			>
				{row.name ?? "Deleted workspace"}
			</Link>
		) : (
			<span className='text-muted-foreground'>No workspace</span>
		),
		value: formatNumber(row.total),
	}));

	const slackStatusRows = data.slack.byStatus.map((row) => ({
		key: row.status,
		label: SLACK_STATUS_LABELS[row.status] ?? row.status,
		value: formatNumber(row.count),
	}));

	const slackFailureRows = data.slack.recentFailures.map((row, index) => ({
		key: `${row.createdAt}-${index}`,
		label: (
			<span className='font-mono text-xs'>{row.error ?? "Unknown error"}</span>
		),
		value: `${formatNumber(row.attempts)} tries`,
		detail: `${describeNotificationType(row.notificationType)} · ${new Date(row.createdAt).toLocaleString("en-GB")}`,
	}));

	return (
		<div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
			<BreakdownCard
				title='By type'
				description='Notifications per event type.'
				rows={typeRows}
				empty='No notifications in this period.'
			/>
			<BreakdownCard
				title='By sender'
				description='Whether a user action or the system triggered it.'
				rows={senderRows}
				empty='No notifications in this period.'
			/>
			<BreakdownCard
				title='Top workspaces'
				description='The 5 workspaces with the most notifications.'
				rows={workspaceRows}
				empty='No notifications in this period.'
			/>
			<BreakdownCard
				title='Slack deliveries'
				description='Notifications forwarded to Slack.'
				rows={slackStatusRows}
				empty='No Slack deliveries in this period.'
			/>
			<BreakdownCard
				title='Recent Slack failures'
				description='The last 10 failed Slack deliveries. Message content is never shown.'
				rows={slackFailureRows}
				empty='No Slack failures in this period.'
			/>
			<BreakdownCard
				title='Email'
				description='Emails sent for invites, password resets and similar events.'
				rows={[]}
				empty='Not tracked: emails are sent directly and no delivery log is kept.'
			/>
		</div>
	);
}
