import { useTranslations } from "use-intl";

import { PageHeader } from "@/shared/components/PageHeader";

import { UsersOverviewCards } from "../components/UsersOverviewCards";
import { UsersTable } from "../components/UsersTable";

export function UsersPage() {
	const t = useTranslations("users");
	const tCommon = useTranslations("common");

	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow={tCommon("platform")}
				title={t("title")}
				description={t("description")}
			/>

			<UsersOverviewCards />

			<UsersTable />
		</div>
	);
}
