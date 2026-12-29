import { useTranslations } from "use-intl";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useFormat } from "@/i18n/use-format";

import type { AdminAiOverview } from "../types";

function niceMax(value: number): number {
	if (value <= 4) return 4;
	const step = 10 ** Math.floor(Math.log10(value));
	const rounded = Math.ceil(value / step) * step;
	return rounded % 4 === 0 ? rounded : Math.ceil(value / 4) * 4;
}

const TOKEN_LINES = [
	{ key: "promptTokens", color: "#f59e0b", dash: undefined },
	{ key: "completionTokens", color: "#0f172a", dash: "6 4" },
] as const;

function LegendLine({ color, dash, label }: { color: string; dash?: string; label: string }) {
	return (
		<span className='flex items-center gap-1.5'>
			<svg className='h-2 w-5' viewBox='0 0 20 8' aria-hidden='true'>
				<line x1='0' x2='20' y1='4' y2='4' stroke={color} strokeWidth='2' strokeDasharray={dash} />
			</svg>
			{label}
		</span>
	);
}

function LegendDot({ className, label }: { className: string; label: string }) {
	return (
		<span className='flex items-center gap-1.5'>
			<span className={`size-2.5 rounded-sm ${className}`} />
			{label}
		</span>
	);
}

export function AiDailyChart({ days }: { days: AdminAiOverview["byDay"] }) {
	const t = useTranslations("ai.daily");
	const format = useFormat();
	const peak = Math.max(0, ...days.map((day) => day.total));
	const scaleMax = niceMax(peak);
	const ticks = [scaleMax, (scaleMax * 3) / 4, scaleMax / 2, scaleMax / 4, 0];
	const labelEvery = Math.max(1, Math.ceil(days.length / 8));
	const total = days.reduce((sum, day) => sum + day.total, 0);
	const failed = days.reduce((sum, day) => sum + day.failed, 0);
	const promptTokens = days.reduce((sum, day) => sum + day.promptTokens, 0);
	const completionTokens = days.reduce((sum, day) => sum + day.completionTokens, 0);
	const hasTokens = promptTokens + completionTokens > 0;
	const tokenMax = niceMax(
		Math.max(0, ...days.flatMap((day) => [day.promptTokens, day.completionTokens])),
	);
	const activeDays = days.filter((day) => day.total > 0).length;

	return (
		<Card className='gap-0 py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex flex-wrap items-start justify-between gap-3'>
					<div>
						<CardTitle>{t("title")}</CardTitle>
						<CardDescription>{t("description")}</CardDescription>
					</div>

					<div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground'>
						<LegendDot className='bg-blue-500' label={t("succeeded")} />
						<LegendDot className='bg-rose-400' label={t("failed")} />
						{hasTokens
							? TOKEN_LINES.map((line) => (
									<LegendLine key={line.key} color={line.color} dash={line.dash} label={t(line.key)} />
								))
							: null}
					</div>
				</div>
			</CardHeader>

			<CardContent className='p-5'>
				<p className='mb-4 text-sm text-muted-foreground'>
					{total === 0
						? t("empty")
						: t("summary", { total, activeDays, days: days.length, failed })}
					{hasTokens ? ` ${t("tokenSummary", { prompt: promptTokens, completion: completionTokens })}` : null}
				</p>

				<div className='flex gap-2'>
					<div className='flex h-48 w-8 shrink-0 flex-col justify-between text-right text-[10px] text-muted-foreground'>
						{ticks.map((tick) => (
							<span key={tick} className='-translate-y-1/2 leading-none first:translate-y-0 last:translate-y-0'>
								{format.number(tick)}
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
							aria-label={[
								t("chartLabel", { total, failed }),
								hasTokens && t("tokenSummary", { prompt: promptTokens, completion: completionTokens }),
							]
								.filter(Boolean)
								.join(". ")}
						>
							{days.map((day) => {
								const succeeded = day.total - day.failed;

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

										{day.failed > 0 ? (
											<div
												className='w-full rounded-t-sm bg-rose-400'
												style={{ height: `${(day.failed / scaleMax) * 100}%` }}
											/>
										) : null}

										{succeeded > 0 ? (
											<div
												className={`w-full bg-blue-500 ${day.failed > 0 ? "" : "rounded-t-sm"}`}
												style={{ height: `${(succeeded / scaleMax) * 100}%` }}
											/>
										) : null}

										<div className='pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-md border bg-popover px-2.5 py-1.5 text-xs whitespace-nowrap text-popover-foreground shadow-md group-hover:block'>
											<p className='font-medium'>{format.utcDay(day.date)}</p>
											<p>{t("tooltipTotal", { count: day.total })}</p>
											<p className='text-blue-600'>{t("tooltipSucceeded", { count: succeeded })}</p>
											<p className='text-rose-600'>{t("tooltipFailed", { count: day.failed })}</p>
											{hasTokens ? (
												<>
													<p>{t("tooltipPromptTokens", { count: day.promptTokens })}</p>
													<p>{t("tooltipCompletionTokens", { count: day.completionTokens })}</p>
												</>
											) : null}
										</div>
									</div>
								);
							})}

							{hasTokens ? (
								<svg
									className='pointer-events-none absolute inset-0 size-full overflow-visible'
									viewBox={`0 0 ${days.length} ${tokenMax}`}
									preserveAspectRatio='none'
									aria-hidden='true'
								>
									{TOKEN_LINES.map((line) => (
										<polyline
											key={line.key}
											points={days
												.map((day, index) => `${index + 0.5},${tokenMax - day[line.key]}`)
												.join(" ")}
											fill='none'
											stroke={line.color}
											strokeWidth='2'
											strokeLinejoin='round'
											strokeDasharray={line.dash}
											vectorEffect='non-scaling-stroke'
										/>
									))}
								</svg>
							) : null}
						</div>
					</div>

					{hasTokens ? (
						<div className='flex h-48 w-10 shrink-0 flex-col justify-between text-[10px] text-muted-foreground'>
							{[4, 3, 2, 1, 0].map((quarter) => (
								<span key={quarter} className='-translate-y-1/2 leading-none first:translate-y-0 last:translate-y-0'>
									{format.compactNumber((tokenMax * quarter) / 4)}
								</span>
							))}
						</div>
					) : null}
				</div>

				<div className={`mt-2 ml-10 ${hasTokens ? "mr-12" : ""} flex gap-[3px] text-[10px] text-muted-foreground`}>
					{days.map((day, index) => (
						<span key={day.date} className='min-w-0 flex-1 overflow-visible whitespace-nowrap'>
							{index % labelEvery === 0 ? format.utcDay(day.date) : ""}
						</span>
					))}
				</div>
			</CardContent>
		</Card>
	);
}
