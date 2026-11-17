import { KeySquare, ShieldCheck, UserCog } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { useAdminAccess } from "@/modules/auth/hooks";
import { useAdminUsers } from "@/modules/users/hooks";

import { useAdminAccessRoles } from "../hooks";

export function AccessControlOverviewCards() {
	const superAdmins = useAdminUsers({ page: 1, limit: 1, systemRole: "SUPER_ADMIN" });
	const systemAdmins = useAdminUsers({ page: 1, limit: 1, systemRole: "SYSTEM_ADMIN" });
	const access = useAdminAccess();
	const roles = useAdminAccessRoles();

	const totalPermissions = roles.data?.find(
		(role) => role.systemRole === "SUPER_ADMIN",
	)?.permissions.length;

	const cards = [
		{
			label: "Super admins",
			value: superAdmins.data?.total.toLocaleString(),
			isPending: superAdmins.isPending,
			icon: ShieldCheck,
			color: "bg-violet-50 text-violet-600",
		},
		{
			label: "System admins",
			value: systemAdmins.data?.total.toLocaleString(),
			isPending: systemAdmins.isPending,
			icon: UserCog,
			color: "bg-blue-50 text-blue-600",
		},
		{
			label: "Your permissions",
			value:
				access.data && totalPermissions !== undefined
					? `${access.data.permissions.length} / ${totalPermissions}`
					: undefined,
			isPending: access.isPending || roles.isPending,
			icon: KeySquare,
			color: "bg-emerald-50 text-emerald-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-3'>
			{cards.map(({ label, value, isPending, icon: Icon, color }) => (
				<Card key={label} className='py-0 shadow-none'>
					<CardContent className='flex items-center gap-4 p-5'>
						<div
							className={`grid size-10 place-items-center rounded-xl ${color}`}
						>
							<Icon className='size-[18px]' />
						</div>

						<div>
							<p className='text-xs text-muted-foreground'>{label}</p>
							<p className='mt-1 text-xl font-semibold'>
								{isPending ? "…" : (value ?? "—")}
							</p>
						</div>
					</CardContent>
				</Card>
			))}
		</div>
	);
}
