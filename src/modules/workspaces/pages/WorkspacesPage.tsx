import { useTranslations } from "use-intl";

import { PageHeader } from "@/shared/components/PageHeader";

import { WorkspacesOverviewCards } from "../components/WorkspacesOverviewCards";
import { WorkspacesTable } from "../components/WorkspacesTable";

export function WorkspacesPage() {
	const t = useTranslations("workspaces");
	const tCommon = useTranslations("common");

	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow={tCommon("platform")}
				title={t("title")}
				description={t("description")}
			/>

			<WorkspacesOverviewCards />

			<WorkspacesTable />
		</div>
	);
}
