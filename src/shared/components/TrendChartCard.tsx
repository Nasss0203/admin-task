import type { ReactNode } from "react";
import {
	Bar,
	CartesianGrid,
	ComposedChart,
	Legend,
	Line,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	TREND_PERIOD_DAYS,
	type TrendPeriodDays,
} from "@/shared/hooks/use-trend-period";

export interface TrendSeries {
	key: string;
	label: string;
	color: string;
	type: "bar" | "line";
	axis?: "left" | "right";
	format: (value: number) => string;
}

interface TrendChartCardProps {
	title: string;
	description: string;
	data: Array<{ date: string }> | undefined;
	series: TrendSeries[];
	days: TrendPeriodDays;
	onDaysChange: (days: TrendPeriodDays) => void;
	summary?: ReactNode;
	isLoading?: boolean;
	error?: unknown;
}

const DAY_LABEL = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	timeZone: "UTC",
});

const AXIS_NUMBER = new Intl.NumberFormat("en-US", { notation: "compact" });

function dayLabel(date: string): string {
	return DAY_LABEL.format(new Date(`${date}T00:00:00Z`));
}

export function TrendChartCard({
	title,
	description,
	data,
	series,
	days,
	onDaysChange,
	summary,
	isLoading = false,
	error,
}: TrendChartCardProps) {
	const hasRightAxis = series.some((item) => item.axis === "right");
	const formatOf = new Map(series.map((item) => [item.key, item.format]));

	return (
		<Card className='gap-0 py-0 shadow-none'>
			<CardHeader className='flex flex-row flex-wrap items-start justify-between gap-3 border-b px-5 py-4'>
				<div className='min-w-0'>
					<CardTitle className='text-sm'>{title}</CardTitle>
					<CardDescription className='mt-0.5 text-xs'>
						{description}
					</CardDescription>
				</div>

				<Select
					value={String(days)}
					onValueChange={(value) => onDaysChange(Number(value) as TrendPeriodDays)}
				>
					<SelectTrigger className='w-36' aria-label='Period'>
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						{TREND_PERIOD_DAYS.map((value) => (
							<SelectItem key={value} value={String(value)}>
								Last {value} days
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</CardHeader>

			<CardContent className='space-y-3 p-5'>
				{error ? (
					<p className='py-16 text-center text-sm text-rose-600'>
						{error instanceof Error ? error.message : "Unable to load the chart"}
					</p>
				) : !data ? (
					<div className='h-64 animate-pulse rounded-lg bg-muted' />
				) : (
					<>
						{summary ? (
							<div className='text-sm text-muted-foreground'>{summary}</div>
						) : null}

						<div
							className={isLoading ? "h-64 opacity-60" : "h-64"}
							role='img'
							aria-label={`${title}, last ${days} days (UTC)`}
						>
							<ResponsiveContainer width='100%' height='100%'>
								<ComposedChart
									data={data}
									margin={{ top: 8, right: hasRightAxis ? 0 : 8, bottom: 0, left: 0 }}
								>
									<CartesianGrid vertical={false} stroke='#e5e7eb' />
									<XAxis
										dataKey='date'
										tickFormatter={dayLabel}
										tick={{ fontSize: 11, fill: "#6b7280" }}
										tickLine={false}
										axisLine={false}
										minTickGap={24}
									/>
									<YAxis
										yAxisId='left'
										tickFormatter={(value: number) => AXIS_NUMBER.format(value)}
										tick={{ fontSize: 11, fill: "#6b7280" }}
										tickLine={false}
										axisLine={false}
										allowDecimals={false}
										width={56}
									/>
									{hasRightAxis ? (
										<YAxis
											yAxisId='right'
											orientation='right'
											tick={{ fontSize: 11, fill: "#6b7280" }}
											tickLine={false}
											axisLine={false}
											allowDecimals={false}
											width={32}
										/>
									) : null}
									<Tooltip
										labelFormatter={(label) => `${dayLabel(String(label))} (UTC)`}
										formatter={(value, name, item) => [
											(formatOf.get(String(item.dataKey)) ?? String)(Number(value)),
											name,
										]}
										contentStyle={{ fontSize: 12, borderRadius: 8 }}
									/>
									<Legend iconType='circle' iconSize={8} wrapperStyle={{ fontSize: 12 }} />
									{series.map((item) =>
										item.type === "bar" ? (
											<Bar
												key={item.key}
												dataKey={item.key}
												name={item.label}
												fill={item.color}
												yAxisId={item.axis ?? "left"}
												radius={[3, 3, 0, 0]}
												maxBarSize={28}
												isAnimationActive={false}
											/>
										) : (
											<Line
												key={item.key}
												dataKey={item.key}
												name={item.label}
												stroke={item.color}
												yAxisId={item.axis ?? "left"}
												type='monotone'
												strokeWidth={2}
												dot={false}
												isAnimationActive={false}
											/>
										),
									)}
								</ComposedChart>
							</ResponsiveContainer>
						</div>
					</>
				)}
			</CardContent>
		</Card>
	);
}
