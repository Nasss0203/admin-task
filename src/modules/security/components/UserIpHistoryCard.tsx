import { LoaderCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { formatDateTime } from "@/modules/billing/utils/billing-formatters";

import { useAdminUserIpHistory } from "../hooks";
import { describeUserAgent } from "../utils/describe-user-agent";

const COLUMN_COUNT = 5;

export function UserIpHistoryCard({ userId }: { userId: string }) {
	const query = useAdminUserIpHistory(userId);
	const items = query.data?.items ?? [];

	return (
		<Card className='gap-0 overflow-hidden py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<CardTitle>IP history</CardTitle>

				<CardDescription>
					IPs and devices that received a sign-in or refresh token
					{query.data ? ` since ${formatDateTime(query.data.since)}` : ""}.
				</CardDescription>
			</CardHeader>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-36 pl-6'>IP address</TableHead>
							<TableHead className='min-w-36'>Device</TableHead>
							<TableHead className='min-w-36'>First seen</TableHead>
							<TableHead className='min-w-36'>Last seen</TableHead>
							<TableHead className='pr-6 text-right'>Tokens</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						{query.isPending ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-28 text-center text-muted-foreground'>
									<span className='inline-flex items-center gap-2'>
										<LoaderCircle className='size-4 animate-spin' />
										Loading IP history…
									</span>
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-28 text-center text-rose-600'>
									{query.error instanceof Error
										? query.error.message
										: "Unable to load IP history"}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-28 text-center text-muted-foreground'>
									No sign-ins in this period.
								</TableCell>
							</TableRow>
						) : (
							items.map((item) => (
								<TableRow key={`${item.ipAddress ?? "unknown"}-${item.userAgent ?? "unknown"}`}>
									<TableCell className='pl-6'>
										<span className='inline-flex items-center gap-2'>
											{item.ipAddress ? (
												<span className='font-mono text-xs'>{item.ipAddress}</span>
											) : (
												<span className='text-sm text-muted-foreground'>Unknown</span>
											)}
											{item.hasOpenSession ? (
												<Badge variant='secondary' className='font-normal'>
													Open
												</Badge>
											) : null}
										</span>
									</TableCell>

									<TableCell className='text-sm' title={item.userAgent ?? undefined}>
										{describeUserAgent(item.userAgent)}
									</TableCell>

									<TableCell className='text-xs text-muted-foreground'>
										{formatDateTime(item.firstSeenAt)}
									</TableCell>

									<TableCell className='text-xs text-muted-foreground'>
										{formatDateTime(item.lastSeenAt)}
									</TableCell>

									<TableCell className='pr-6 text-right text-sm tabular-nums'>
										{item.tokensIssued}
									</TableCell>
								</TableRow>
							))
						)}
					</TableBody>
				</Table>
			</div>

			<p className='border-t px-6 py-3 text-xs text-muted-foreground'>
				IP is recorded from 18 Nov 2026. Each sign-in or refresh issues a token,
				so the count grows while the user stays active.
			</p>
		</Card>
	);
}
