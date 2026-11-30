import { toIntlLocale, type AppLocale } from "./config.ts";

export const EMPTY_VALUE = "—";

const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

export interface FormatOptions {
	timeZone?: string;
}

function toValidDate(value: string | null | undefined): Date | null {
	if (!value) {
		return null;
	}
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
}

export function createFormatters(
	locale: AppLocale,
	{ timeZone }: FormatOptions = {},
) {
	const tag = toIntlLocale(locale);
	const numberFormat = new Intl.NumberFormat(tag);
	const compactNumberFormat = new Intl.NumberFormat(tag, {
		notation: "compact",
	});
	const dateTimeFormat = new Intl.DateTimeFormat(tag, {
		dateStyle: "medium",
		timeStyle: "short",
		timeZone,
	});
	const utcDayFormat = new Intl.DateTimeFormat(tag, {
		day: "numeric",
		month: "short",
		timeZone: "UTC",
	});

	const longDateFormat = new Intl.DateTimeFormat(tag, {
		weekday: "long",
		month: "long",
		day: "numeric",
		timeZone,
	});
	const timeFormat = new Intl.DateTimeFormat(tag, {
		hour: "2-digit",
		minute: "2-digit",
		timeZone,
	});

	function fixed(value: number, fractionDigits: number): string {
		return new Intl.NumberFormat(tag, {
			minimumFractionDigits: fractionDigits,
			maximumFractionDigits: fractionDigits,
		}).format(value);
	}

	function dateTime(value: string | null | undefined): string {
		const date = toValidDate(value);
		return date ? dateTimeFormat.format(date) : EMPTY_VALUE;
	}

	return {
		number(value: number): string {
			return numberFormat.format(value);
		},

		compactNumber(value: number): string {
			return compactNumberFormat.format(value);
		},

		currency(amount: number, currency: string): string {
			const code = currency.toUpperCase();
			return new Intl.NumberFormat(tag, {
				style: "currency",
				currency: code,
				maximumFractionDigits: code === "VND" ? 0 : 2,
			}).format(amount);
		},

		compactCurrency(amount: number, currency: string): string {
			const symbol =
				new Intl.NumberFormat(tag, {
					style: "currency",
					currency: currency.toUpperCase(),
				})
					.formatToParts(0)
					.find((part) => part.type === "currency")?.value ?? currency;

			const compact = new Intl.NumberFormat(tag, {
				notation: "compact",
				compactDisplay: "long",
				maximumFractionDigits: 2,
			}).format(amount);

			return `${compact} ${symbol}`;
		},

		dateTime,

		dateRange(start: string | null, end: string | null): string {
			if (!start && !end) {
				return EMPTY_VALUE;
			}
			return `${dateTime(start)} – ${dateTime(end)}`;
		},

		/** Fixed number of decimals, e.g. "12.3" / "12,3". */
		fixed,

		/** `value` is already a percentage (0–100), e.g. 99 → "99%". */
		percent(value: number, fractionDigits = 0): string {
			return new Intl.NumberFormat(tag, {
				style: "percent",
				minimumFractionDigits: fractionDigits,
				maximumFractionDigits: fractionDigits,
			}).format(Number.isFinite(value) ? value / 100 : 0);
		},

		/** Size in bytes with units B/KB/MB/GB/TB (base 1024). */
		bytes(bytes: number): string {
			if (!Number.isFinite(bytes) || bytes <= 0) {
				return `${numberFormat.format(0)} B`;
			}
			const unitIndex = Math.min(
				Math.floor(Math.log(bytes) / Math.log(1024)),
				BYTE_UNITS.length - 1,
			);
			const value = new Intl.NumberFormat(tag, {
				maximumFractionDigits: unitIndex === 0 ? 0 : 2,
			}).format(bytes / 1024 ** unitIndex);
			return `${value} ${BYTE_UNITS[unitIndex]}`;
		},

		/** Size in megabytes, shown as GB from 1024 MB, one decimal. */
		megabytes(megabytes: number): string {
			return megabytes >= 1024
				? `${fixed(megabytes / 1024, 1)} GB`
				: `${fixed(megabytes, 1)} MB`;
		},

		/** Weekday, month and day, e.g. "Monday, November 30". */
		longDate(date: Date): string {
			return longDateFormat.format(date);
		},

		/** Hours and minutes of a timestamp in milliseconds. */
		time(timestamp: number): string {
			return Number.isFinite(timestamp) && timestamp > 0
				? timeFormat.format(new Date(timestamp))
				: EMPTY_VALUE;
		},

		utcDay(date: string): string {
			const value = toValidDate(`${date}T00:00:00Z`);
			return value ? utcDayFormat.format(value) : EMPTY_VALUE;
		},
	};
}

export type Formatters = ReturnType<typeof createFormatters>;
