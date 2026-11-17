import { PageHeader } from "@/shared/components/PageHeader";

import { WorkspacesOverviewCards } from "../components/WorkspacesOverviewCards";
import { WorkspacesTable } from "../components/WorkspacesTable";

export function WorkspacesPage() {
	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow='Platform'
				title='Workspaces'
				description='Workspaces, owners and membership across the platform.'
			/>

			<WorkspacesOverviewCards />

			<WorkspacesTable />
		</div>
	);
}
