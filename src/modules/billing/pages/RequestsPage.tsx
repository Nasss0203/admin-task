import { PageHeader } from "@/shared/components/PageHeader";

import { BillingLimitRequestsTable } from "../components/BillingLimitRequestsTable";

export function RequestsPage() {
	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow='SaaS & operations'
				title='Requests'
				description='Review requests from workspaces that need more than their plan allows.'
			/>

			<BillingLimitRequestsTable />
		</div>
	);
}
