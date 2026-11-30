import { LoaderCircle } from "lucide-react";
import { useTranslations } from "use-intl";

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
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";

import { useAdminUserIpHistory } from "../hooks";
import { useSecurityLabels } from "../utils/use-security-labels";

const COLUMN_COUNT = 5;

export function UserIpHistoryCard({ userId }: { userId: string }) {
	const t = useTranslations("security");
	const format = useFormat();
	const errorText = useApiErrorMessage();
	const labels = useSecurityLabels();
	const query = useAdminUserIpHistory(userId);
	const items = query.data?.items ?? [];

	return (
		<Card className='gap-0 overflow-hidden py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<CardTitle>{t("ipHistory.title")}</CardTitle>

				<CardDescription>
					{query.data
						? t("ipHistory.descriptionSince", {
								date: format.dateTime(query.data.since),
							})
						: t("ipHistory.description")}
				</CardDescription>
			</CardHeader>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-36 pl-6'>{t("columns.ipAddress")}</TableHead>
							<TableHead className='min-w-36'>{t("columns.device")}</TableHead>
							<TableHead className='min-w-36'>{t("columns.firstSeen")}</TableHead>
							<TableHead className='min-w-36'>{t("columns.lastSeen")}</TableHead>
							<TableHead className='pr-6 text-right'>{t("columns.tokens")}</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						{query.isPending ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-28 text-center text-muted-foreground'>
									<span className='inline-flex items-center gap-2'>
										<LoaderCircle className='size-4 animate-spin' />
										{t("ipHistory.loading")}
									</span>
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-28 text-center text-rose-600'>
									{errorText(query.error, t("ipHistory.loadError"))}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-28 text-center text-muted-foreground'>
									{t("ipHistory.empty")}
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
												<span className='text-sm text-muted-foreground'>{t("unknown")}</span>
											)}
											{item.hasOpenSession ? (
												<Badge variant='secondary' className='font-normal'>
													{t("ipHistory.open")}
												</Badge>
											) : null}
										</span>
									</TableCell>

									<TableCell className='text-sm' title={item.userAgent ?? undefined}>
										{labels.userAgent(item.userAgent)}
									</TableCell>

									<TableCell className='text-xs text-muted-foreground'>
										{format.dateTime(item.firstSeenAt)}
									</TableCell>

									<TableCell className='text-xs text-muted-foreground'>
										{format.dateTime(item.lastSeenAt)}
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
				{t("ipHistory.note")}
			</p>
		</Card>
	);
}
