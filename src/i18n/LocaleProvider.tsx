import { useState, type PropsWithChildren } from "react";
import { IntlProvider } from "use-intl";

import type { AppLocale } from "./config";
import { LocaleContext } from "./locale-context";
import { readStoredLocale, writeStoredLocale } from "./locale-storage";
import { messages } from "./messages";

function applyDocumentLang(locale: AppLocale) {
	document.documentElement.lang = locale;
}

function readInitialLocale(): AppLocale {
	const locale = readStoredLocale();
	applyDocumentLang(locale);
	return locale;
}

export function LocaleProvider({ children }: PropsWithChildren) {
	const [locale, setLocaleState] = useState(readInitialLocale);

	function setLocale(next: AppLocale) {
		writeStoredLocale(next);
		applyDocumentLang(next);
		setLocaleState(next);
	}

	return (
		<LocaleContext value={{ locale, setLocale }}>
			<IntlProvider locale={locale} messages={messages[locale]}>
				{children}
			</IntlProvider>
		</LocaleContext>
	);
}
