import { UserCheck, UserRoundX, Users } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { useAdminDashboardOverview } from "@/modules/dashboard/hooks";

export function UsersOverviewCards() {
	const { data, isPending, isError } = useAdminDashboardOverview();

	const cards = [
		{
			label: "Total users",
			value: data?.totalUsers,
			icon: Users,
			color: "bg-blue-50 text-blue-600",
		},
		{
			label: "Active",
			value: data?.activeUsers,
			icon: UserCheck,
			color: "bg-emerald-50 text-emerald-600",
		},
		{
			label: "Locked",
			value: data?.inactiveUsers,
			icon: UserRoundX,
			color: "bg-rose-50 text-rose-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-3'>
			{cards.map(({ label, value, icon: Icon, color }) => (
				<Card key={label} className='py-0 shadow-none'>
					<CardContent className='flex items-center gap-4 p-5'>
						<div
							className={`grid size-10 place-items-center rounded-xl ${color}`}
						>
							<Icon className='size-[18px]' />
						</div>

						<div>
							<p className='text-xs text-muted-foreground'>
								{label}
							</p>
							<p className='mt-1 text-xl font-semibold'>
								{isPending
									? "…"
									: isError || value === undefined
										? "—"
										: value.toLocaleString()}
							</p>
						</div>
					</CardContent>
				</Card>
			))}
		</div>
	);
}
