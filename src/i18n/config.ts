export const locales = ["en", "vi"] as const;

export type AppLocale = (typeof locales)[number];

export const defaultLocale: AppLocale = "en";

export const LOCALE_STORAGE_KEY = "taskmanly-admin-locale";

export const localeNames: Record<AppLocale, string> = {
	en: "English",
	vi: "Tiếng Việt",
};

const intlLocales: Record<AppLocale, "en-US" | "vi-VN"> = {
	en: "en-US",
	vi: "vi-VN",
};

export function isAppLocale(value: unknown): value is AppLocale {
	return (
		typeof value === "string" &&
		(locales as readonly string[]).includes(value)
	);
}

export function toIntlLocale(locale: AppLocale): "en-US" | "vi-VN" {
	return intlLocales[locale];
}
