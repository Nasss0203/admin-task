import type { PropsWithChildren } from "react";

import { LocaleProvider } from "@/i18n/LocaleProvider";
import { AuthBootstrap } from "@/modules/auth/components/AuthBootstrap";

import { QueryProvider } from "./QueryProvider";

export function AppProviders({ children }: PropsWithChildren) {
	return (
		<LocaleProvider>
			<QueryProvider>
				<AuthBootstrap>{children}</AuthBootstrap>
			</QueryProvider>
		</LocaleProvider>
	);
}
