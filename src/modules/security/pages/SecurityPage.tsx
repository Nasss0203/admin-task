import { Card, CardContent } from "@/components/ui/card";
import { useAdminAccess } from "@/modules/auth/hooks";
import { PageHeader } from "@/shared/components/PageHeader";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { ActivityLogTable } from "../components/ActivityLogTable";

export function SecurityPage() {
	const access = useAdminAccess();
	const canRead =
		access.data?.permissions.includes(ADMIN_PERMISSIONS.AUDIT_READ) ?? false;

	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow='Trust & safety'
				title='Audit & security'
				description='Activity users recorded in their workspaces, searchable by user, workspace and period.'
			/>

			{access.isPending || !canRead ? (
				<Card className='py-0 shadow-none'>
					<CardContent className='p-10 text-center text-sm text-muted-foreground'>
						{access.isPending
							? "Loading…"
							: "You don't have permission to view the activity log."}
					</CardContent>
				</Card>
			) : (
				<ActivityLogTable />
			)}
		</div>
	);
}
