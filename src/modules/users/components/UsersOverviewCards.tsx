import { UserCheck, UserPlus, UserRoundX, Users } from "lucide-react";

import { formatNumber } from "@/modules/billing/utils/billing-formatters";
import {
	useAdminDashboardOverview,
	useAdminDashboardTrends,
} from "@/modules/dashboard/hooks";
import { StatCard } from "@/shared/components/StatCard";

export function UsersOverviewCards() {
	const { data, isPending, isError } = useAdminDashboardOverview();
	const trends = useAdminDashboardTrends(30);
	const newUsersLastWeek = trends.data?.byDay
		.slice(-7)
		.reduce((sum, day) => sum + day.newUsers, 0);

	const cards = [
		{
			label: "Total users",
			value: data?.totalUsers,
			icon: Users,
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			label: "Active",
			value: data?.activeUsers,
			icon: UserCheck,
			iconClassName: "bg-emerald-50 text-emerald-600",
		},
		{
			label: "Locked",
			value: data?.inactiveUsers,
			icon: UserRoundX,
			iconClassName: "bg-rose-50 text-rose-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
			{cards.map(({ value, ...card }) => (
				<StatCard
					key={card.label}
					{...card}
					value={isError || value === undefined ? "—" : formatNumber(value)}
					isLoading={isPending}
				/>
			))}
			<StatCard
				label='New in 30 days'
				value={
					trends.isError || !trends.data
						? "—"
						: formatNumber(trends.data.totals.newUsers)
				}
				detail={
					newUsersLastWeek === undefined
						? undefined
						: `${formatNumber(newUsersLastWeek)} in the last 7 days`
				}
				icon={UserPlus}
				iconClassName='bg-violet-50 text-violet-600'
				isLoading={trends.isPending}
			/>
		</div>
	);
}
