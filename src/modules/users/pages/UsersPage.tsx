import { PageHeader } from "@/shared/components/PageHeader";

import { UsersOverviewCards } from "../components/UsersOverviewCards";
import { UsersTable } from "../components/UsersTable";

export function UsersPage() {
	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow='Platform'
				title='Users'
				description='Accounts, system roles and status across the platform.'
			/>

			<UsersOverviewCards />

			<UsersTable />
		</div>
	);
}
