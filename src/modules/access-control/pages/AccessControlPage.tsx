import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/shared/components/PageHeader";

import { AccessControlOverviewCards } from "../components/AccessControlOverviewCards";
import { AdminAccountsTable } from "../components/AdminAccountsTable";
import { RolePermissionsGrid } from "../components/RolePermissionsGrid";

export function AccessControlPage() {
	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow='Privileged access'
				title='Access control'
				description='Admin accounts and the permissions each system role grants.'
			/>

			<AccessControlOverviewCards />

			<Tabs defaultValue='admins' className='gap-4'>
				<TabsList>
					<TabsTrigger value='admins'>Admin accounts</TabsTrigger>
					<TabsTrigger value='roles'>Roles & permissions</TabsTrigger>
				</TabsList>

				<TabsContent value='admins'>
					<AdminAccountsTable />
				</TabsContent>

				<TabsContent value='roles'>
					<RolePermissionsGrid />
				</TabsContent>
			</Tabs>
		</div>
	);
}
