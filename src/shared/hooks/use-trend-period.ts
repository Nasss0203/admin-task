import { useSearchParams } from "react-router-dom";

export const TREND_PERIOD_DAYS = [7, 30, 90] as const;

export type TrendPeriodDays = (typeof TREND_PERIOD_DAYS)[number];

const DEFAULT_DAYS: TrendPeriodDays = 30;

function toPeriodDays(value: string | null): TrendPeriodDays {
	const days = Number(value);
	return TREND_PERIOD_DAYS.includes(days as TrendPeriodDays)
		? (days as TrendPeriodDays)
		: DEFAULT_DAYS;
}

export function useTrendPeriod() {
	const [searchParams, setSearchParams] = useSearchParams();
	const days = toPeriodDays(searchParams.get("days"));

	function setDays(value: TrendPeriodDays) {
		setSearchParams(
			(current) => {
				const next = new URLSearchParams(current);
				if (value === DEFAULT_DAYS) {
					next.delete("days");
				} else {
					next.set("days", String(value));
				}
				return next;
			},
			{ replace: true },
		);
	}

	return { days, setDays };
}
