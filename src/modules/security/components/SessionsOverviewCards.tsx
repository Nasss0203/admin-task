import { KeyRound, ShieldCheck, Users } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { formatNumber } from "@/modules/billing/utils/billing-formatters";

import { useAdminSessionsOverview } from "../hooks";

export function SessionsOverviewCards() {
	const { data } = useAdminSessionsOverview();

	const count = (value: number | undefined) =>
		value === undefined ? "—" : formatNumber(value);

	const metrics = [
		{ label: "Open sessions", value: count(data?.activeSessions), icon: KeyRound, color: "bg-blue-50 text-blue-600" },
		{ label: "Signed-in users", value: count(data?.usersWithSessions), icon: Users, color: "bg-emerald-50 text-emerald-600" },
		{ label: "Admin sessions", value: count(data?.adminSessions), icon: ShieldCheck, color: "bg-violet-50 text-violet-600" },
	];

	return (
		<div className='grid gap-4 sm:grid-cols-3'>
			{metrics.map(({ label, value, icon: Icon, color }) => (
				<Card key={label} className='py-0 shadow-none'>
					<CardContent className='flex items-center gap-4 p-5'>
						<div className={`grid size-10 place-items-center rounded-xl ${color}`}>
							<Icon className='size-[18px]' />
						</div>

						<div>
							<p className='text-xs text-muted-foreground'>{label}</p>
							<p className='mt-1 text-xl font-semibold'>{value}</p>
						</div>
					</CardContent>
				</Card>
			))}
		</div>
	);
}
