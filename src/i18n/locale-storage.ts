import {
	defaultLocale,
	isAppLocale,
	LOCALE_STORAGE_KEY,
	type AppLocale,
} from "./config.ts";

type LocaleStorage = Pick<Storage, "getItem" | "setItem">;

export type GetLocaleStorage = () => LocaleStorage | null | undefined;

function getBrowserStorage(): LocaleStorage | null {
	return typeof window === "undefined" ? null : window.localStorage;
}

export function readStoredLocale(
	getStorage: GetLocaleStorage = getBrowserStorage,
): AppLocale {
	try {
		const value = getStorage()?.getItem(LOCALE_STORAGE_KEY);
		return isAppLocale(value) ? value : defaultLocale;
	} catch {
		return defaultLocale;
	}
}

export function writeStoredLocale(
	locale: AppLocale,
	getStorage: GetLocaleStorage = getBrowserStorage,
): boolean {
	try {
		const storage = getStorage();
		if (!storage) {
			return false;
		}
		storage.setItem(LOCALE_STORAGE_KEY, locale);
		return true;
	} catch {
		return false;
	}
}
