import { KeySquare, ShieldCheck, UserCog } from "lucide-react";
import { useTranslations } from "use-intl";

import { useFormat } from "@/i18n/use-format";

import { useAdminAccess } from "@/modules/auth/hooks";
import { useAdminUsers } from "@/modules/users/hooks";
import { StatCard } from "@/shared/components/StatCard";

import { useAdminAccessRoles } from "../hooks";

export function AccessControlOverviewCards() {
	const t = useTranslations("accessControl.overview");
	const format = useFormat();
	const superAdmins = useAdminUsers({ page: 1, limit: 1, systemRole: "SUPER_ADMIN" });
	const systemAdmins = useAdminUsers({ page: 1, limit: 1, systemRole: "SYSTEM_ADMIN" });
	const access = useAdminAccess();
	const roles = useAdminAccessRoles();

	const totalPermissions = roles.data?.find(
		(role) => role.systemRole === "SUPER_ADMIN",
	)?.permissions.length;

	const cards = [
		{
			id: "super",
			label: t("superAdmins"),
			value:
				superAdmins.data === undefined
					? undefined
					: format.number(superAdmins.data.total),
			isPending: superAdmins.isPending,
			icon: ShieldCheck,
			iconClassName: "bg-violet-50 text-violet-600",
		},
		{
			id: "system",
			label: t("systemAdmins"),
			value:
				systemAdmins.data === undefined
					? undefined
					: format.number(systemAdmins.data.total),
			isPending: systemAdmins.isPending,
			icon: UserCog,
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			id: "permissions",
			label: t("yourPermissions"),
			value:
				access.data && totalPermissions !== undefined
					? t("permissionRatio", {
							own: access.data.permissions.length,
							total: totalPermissions,
						})
					: undefined,
			isPending: access.isPending || roles.isPending,
			icon: KeySquare,
			iconClassName: "bg-emerald-50 text-emerald-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-3'>
			{cards.map(({ id, value, isPending, ...card }) => (
				<StatCard
					key={id}
					{...card}
					value={value ?? "—"}
					isLoading={isPending}
				/>
			))}
		</div>
	);
}
