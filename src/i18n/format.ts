import { toIntlLocale, type AppLocale } from "./config.ts";

export const EMPTY_VALUE = "—";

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

		utcDay(date: string): string {
			const value = toValidDate(`${date}T00:00:00Z`);
			return value ? utcDayFormat.format(value) : EMPTY_VALUE;
		},
	};
}

export type Formatters = ReturnType<typeof createFormatters>;
