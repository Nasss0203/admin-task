import { KeySquare, ShieldCheck, UserCog } from "lucide-react";

import { useAdminAccess } from "@/modules/auth/hooks";
import { useAdminUsers } from "@/modules/users/hooks";
import { StatCard } from "@/shared/components/StatCard";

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
			iconClassName: "bg-violet-50 text-violet-600",
		},
		{
			label: "System admins",
			value: systemAdmins.data?.total.toLocaleString(),
			isPending: systemAdmins.isPending,
			icon: UserCog,
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			label: "Your permissions",
			value:
				access.data && totalPermissions !== undefined
					? `${access.data.permissions.length} / ${totalPermissions}`
					: undefined,
			isPending: access.isPending || roles.isPending,
			icon: KeySquare,
			iconClassName: "bg-emerald-50 text-emerald-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-3'>
			{cards.map(({ value, isPending, ...card }) => (
				<StatCard
					key={card.label}
					{...card}
					value={value ?? "—"}
					isLoading={isPending}
				/>
			))}
		</div>
	);
}
