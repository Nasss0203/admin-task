import { useTranslations } from "use-intl";

import { PageHeader } from "@/shared/components/PageHeader";

import { BillingLimitRequestsTable } from "../components/BillingLimitRequestsTable";

export function RequestsPage() {
	const t = useTranslations("billing.pages");
	const tNav = useTranslations("navigation");

	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow={tNav("groups.operations")}
				title={tNav("items.requests")}
				description={t("requestsDescription")}
			/>

			<BillingLimitRequestsTable />
		</div>
	);
}
