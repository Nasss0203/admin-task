import { Check, Minus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useAdminAccess } from "@/modules/auth/hooks";
import { ROLE_LABELS } from "@/modules/users/utils/user-labels";
import type { AdminPermission } from "@/shared/permissions";

import { useAdminAccessRoles } from "../hooks";

function permissionArea(permission: AdminPermission): string {
	const area = permission.split(".")[1] ?? permission;

	if (area === "ai") return "AI";

	return area.charAt(0).toUpperCase() + area.slice(1).replace(/-/g, " ");
}

function groupByArea(
	permissions: readonly AdminPermission[],
): [string, AdminPermission[]][] {
	const groups = new Map<string, AdminPermission[]>();

	for (const permission of permissions) {
		const area = permissionArea(permission);
		groups.set(area, [...(groups.get(area) ?? []), permission]);
	}

	return [...groups.entries()];
}

export function RolePermissionsGrid() {
	const roles = useAdminAccessRoles();
	const { data: access } = useAdminAccess();

	if (roles.isPending) {
		return (
			<p className='py-10 text-center text-sm text-muted-foreground'>
				Loading roles…
			</p>
		);
	}

	if (roles.isError) {
		return (
			<p className='py-10 text-center text-sm text-rose-600'>
				{roles.error instanceof Error
					? roles.error.message
					: "Unable to load roles"}
			</p>
		);
	}

	return (
		<div className='grid gap-4 lg:grid-cols-2'>
			{roles.data.map((role) => (
				<Card key={role.systemRole} className='gap-0 py-0 shadow-none'>
					<CardHeader className='border-b py-4'>
						<CardTitle className='flex items-center gap-2'>
							{ROLE_LABELS[role.systemRole]}
							{access?.systemRole === role.systemRole ? (
								<Badge variant='secondary' className='font-normal'>
									Your role
								</Badge>
							) : null}
						</CardTitle>

						<CardDescription>
							{role.permissions.length} permissions
						</CardDescription>
					</CardHeader>

					<CardContent className='space-y-4 p-5'>
						{groupByArea(role.permissions).map(([area, permissions]) => (
							<div key={area}>
								<p className='text-xs font-medium text-muted-foreground'>
									{area}
								</p>

								<ul className='mt-1.5 space-y-1'>
									{permissions.map((permission) => {
										const granted =
											access?.permissions.includes(permission) ?? false;

										return (
											<li
												key={permission}
												className='flex items-center gap-2 font-mono text-xs'
											>
												{granted ? (
													<Check
														className='size-3.5 text-emerald-600'
														aria-label='You have this permission'
													/>
												) : (
													<Minus
														className='size-3.5 text-muted-foreground'
														aria-label='You do not have this permission'
													/>
												)}
												{permission}
											</li>
										);
									})}
								</ul>
							</div>
						))}
					</CardContent>
				</Card>
			))}
		</div>
	);
}
