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
import { useTranslations } from "use-intl";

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
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";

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
	const t = useTranslations("trendChart");
	const format = useFormat();
	const getErrorMessage = useApiErrorMessage();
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
					<SelectTrigger className='w-36' aria-label={t("period")}>
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						{TREND_PERIOD_DAYS.map((value) => (
							<SelectItem key={value} value={String(value)}>
								{t("lastDays", { days: value })}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</CardHeader>

			<CardContent className='space-y-3 p-5'>
				{error ? (
					<p className='py-16 text-center text-sm text-rose-600'>
						{getErrorMessage(error, t("loadFailed"))}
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
							aria-label={t("chartLabel", { title, days })}
						>
							<ResponsiveContainer width='100%' height='100%'>
								<ComposedChart
									data={data}
									margin={{ top: 8, right: hasRightAxis ? 0 : 8, bottom: 0, left: 0 }}
								>
									<CartesianGrid vertical={false} stroke='#e5e7eb' />
									<XAxis
										dataKey='date'
										tickFormatter={format.utcDay}
										tick={{ fontSize: 11, fill: "#6b7280" }}
										tickLine={false}
										axisLine={false}
										minTickGap={24}
									/>
									<YAxis
										yAxisId='left'
										tickFormatter={format.compactNumber}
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
										labelFormatter={(label) => t("utcDay", { day: format.utcDay(String(label)) })}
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
