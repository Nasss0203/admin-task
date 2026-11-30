import { createContext, useContext } from "react";

import type { AppLocale } from "./config";

export interface LocaleContextValue {
	locale: AppLocale;
	setLocale: (locale: AppLocale) => void;
}

export const LocaleContext = createContext<LocaleContextValue | null>(null);

export function useAppLocale(): LocaleContextValue {
	const value = useContext(LocaleContext);
	if (!value) {
		throw new Error("useAppLocale must be used inside LocaleProvider");
	}
	return value;
}
