import { KeyRound, ShieldCheck, Users } from "lucide-react";

import { formatNumber } from "@/modules/billing/utils/billing-formatters";
import { StatCard } from "@/shared/components/StatCard";

import { useAdminSessionsOverview } from "../hooks";

export function SessionsOverviewCards() {
	const { data } = useAdminSessionsOverview();

	const count = (value: number | undefined) =>
		value === undefined ? "—" : formatNumber(value);

	const metrics = [
		{ label: "Open sessions", value: count(data?.activeSessions), icon: KeyRound, iconClassName: "bg-blue-50 text-blue-600" },
		{ label: "Signed-in users", value: count(data?.usersWithSessions), icon: Users, iconClassName: "bg-emerald-50 text-emerald-600" },
		{ label: "Admin sessions", value: count(data?.adminSessions), icon: ShieldCheck, iconClassName: "bg-violet-50 text-violet-600" },
	];

	return (
		<div className='grid gap-4 sm:grid-cols-3'>
			{metrics.map((metric) => (
				<StatCard key={metric.label} {...metric} />
			))}
		</div>
	);
}
