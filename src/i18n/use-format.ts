import { useLocale } from "use-intl";

import { createFormatters } from "./format";

export function useFormat() {
	const locale = useLocale();
	return createFormatters(locale);
}
