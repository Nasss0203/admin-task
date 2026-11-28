import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { formatNumber } from "@/modules/billing/utils/billing-formatters";

import type { AdminNotificationOverview } from "../types";

const DAY_LABEL = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	timeZone: "UTC",
});

function dayLabel(date: string): string {
	return DAY_LABEL.format(new Date(`${date}T00:00:00Z`));
}

function niceMax(value: number): number {
	if (value <= 4) return 4;
	const step = 10 ** Math.floor(Math.log10(value));
	const rounded = Math.ceil(value / step) * step;
	return rounded % 4 === 0 ? rounded : Math.ceil(value / 4) * 4;
}

function LegendDot({ className, label }: { className: string; label: string }) {
	return (
		<span className='flex items-center gap-1.5'>
			<span className={`size-2.5 rounded-sm ${className}`} />
			{label}
		</span>
	);
}

export function NotificationDailyChart({
	days,
}: {
	days: AdminNotificationOverview["byDay"];
}) {
	const peak = Math.max(0, ...days.map((day) => day.total));
	const scaleMax = niceMax(peak);
	const ticks = [scaleMax, (scaleMax * 3) / 4, scaleMax / 2, scaleMax / 4, 0];
	const labelEvery = Math.max(1, Math.ceil(days.length / 8));
	const total = days.reduce((sum, day) => sum + day.total, 0);
	const read = days.reduce((sum, day) => sum + day.read, 0);
	const activeDays = days.filter((day) => day.total > 0).length;

	return (
		<Card className='gap-0 py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex flex-wrap items-start justify-between gap-3'>
					<div>
						<CardTitle>Notifications per day</CardTitle>
						<CardDescription>
							Each bar is one day (UTC): how many in-app notifications were sent
							and how many of them have been read. Hover a bar for the exact
							numbers.
						</CardDescription>
					</div>

					<div className='flex items-center gap-4 text-xs text-muted-foreground'>
						<LegendDot className='bg-blue-500' label='Read' />
						<LegendDot className='bg-amber-400' label='Unread' />
					</div>
				</div>
			</CardHeader>

			<CardContent className='p-5'>
				<p className='mb-4 text-sm text-muted-foreground'>
					{total === 0
						? "No notifications in this period."
						: `${formatNumber(total)} notifications on ${activeDays} of ${days.length} days, ${formatNumber(read)} read.`}
				</p>

				<div className='flex gap-2'>
					<div className='flex h-48 w-8 shrink-0 flex-col justify-between text-right text-[10px] text-muted-foreground'>
						{ticks.map((tick) => (
							<span key={tick} className='-translate-y-1/2 leading-none first:translate-y-0 last:translate-y-0'>
								{formatNumber(tick)}
							</span>
						))}
					</div>

					<div className='relative h-48 min-w-0 flex-1'>
						<div className='pointer-events-none absolute inset-0 flex flex-col justify-between'>
							{ticks.map((tick) => (
								<div
									key={tick}
									className={`border-t ${tick === 0 ? "border-slate-300" : "border-dashed border-slate-200"}`}
								/>
							))}
						</div>

						<div
							className='relative flex h-full items-end gap-[3px]'
							role='img'
							aria-label={`Notifications per day: ${total} sent, ${read} read`}
						>
							{days.map((day) => {
								const unread = day.total - day.read;

								return (
									<div
										key={day.date}
										className='group relative flex h-full min-w-0 flex-1 flex-col justify-end'
									>
										{day.total > 0 ? (
											<span className='mb-1 text-center text-[10px] font-medium leading-none'>
												{day.total}
											</span>
										) : null}

										{unread > 0 ? (
											<div
												className='w-full rounded-t-sm bg-amber-400'
												style={{ height: `${(unread / scaleMax) * 100}%` }}
											/>
										) : null}

										{day.read > 0 ? (
											<div
												className={`w-full bg-blue-500 ${unread > 0 ? "" : "rounded-t-sm"}`}
												style={{ height: `${(day.read / scaleMax) * 100}%` }}
											/>
										) : null}

										<div className='pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-md border bg-popover px-2.5 py-1.5 text-xs whitespace-nowrap text-popover-foreground shadow-md group-hover:block'>
											<p className='font-medium'>{dayLabel(day.date)}</p>
											<p>{formatNumber(day.total)} notifications</p>
											<p className='text-blue-600'>{formatNumber(day.read)} read</p>
											<p className='text-amber-600'>{formatNumber(unread)} unread</p>
										</div>
									</div>
								);
							})}
						</div>
					</div>
				</div>

				<div className='mt-2 ml-10 flex gap-[3px] text-[10px] text-muted-foreground'>
					{days.map((day, index) => (
						<span key={day.date} className='min-w-0 flex-1 overflow-visible whitespace-nowrap'>
							{index % labelEvery === 0 ? dayLabel(day.date) : ""}
						</span>
					))}
				</div>
			</CardContent>
		</Card>
	);
}
