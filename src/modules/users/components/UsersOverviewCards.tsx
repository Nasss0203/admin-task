import { UserCheck, UserPlus, UserRoundX, Users } from "lucide-react";
import { useTranslations } from "use-intl";

import { useFormat } from "@/i18n/use-format";
import {
	useAdminDashboardOverview,
	useAdminDashboardTrends,
} from "@/modules/dashboard/hooks";
import { StatCard } from "@/shared/components/StatCard";

export function UsersOverviewCards() {
	const t = useTranslations("users.overview");
	const format = useFormat();
	const { data, isPending, isError } = useAdminDashboardOverview();
	const trends = useAdminDashboardTrends(30);
	const newUsersLastWeek = trends.data?.byDay
		.slice(-7)
		.reduce((sum, day) => sum + day.newUsers, 0);

	const cards = [
		{
			id: "total",
			label: t("totalUsers"),
			value: data?.totalUsers,
			icon: Users,
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			id: "active",
			label: t("active"),
			value: data?.activeUsers,
			icon: UserCheck,
			iconClassName: "bg-emerald-50 text-emerald-600",
		},
		{
			id: "locked",
			label: t("locked"),
			value: data?.inactiveUsers,
			icon: UserRoundX,
			iconClassName: "bg-rose-50 text-rose-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
			{cards.map(({ id, value, ...card }) => (
				<StatCard
					key={id}
					{...card}
					value={isError || value === undefined ? "—" : format.number(value)}
					isLoading={isPending}
				/>
			))}
			<StatCard
				label={t("newIn30Days")}
				value={
					trends.isError || !trends.data
						? "—"
						: format.number(trends.data.totals.newUsers)
				}
				detail={
					newUsersLastWeek === undefined
						? undefined
						: t("inLast7Days", { count: newUsersLastWeek })
				}
				icon={UserPlus}
				iconClassName='bg-violet-50 text-violet-600'
				isLoading={trends.isPending}
			/>
		</div>
	);
}
