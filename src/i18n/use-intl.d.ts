import type { AppLocale } from "./config";
import type { AppMessages } from "./messages";

declare module "use-intl" {
	interface AppConfig {
		Locale: AppLocale;
		Messages: AppMessages;
	}
}
