import { Building2, FileText, Layers, Trash2 } from "lucide-react";

import { formatNumber } from "@/modules/billing/utils/billing-formatters";
import { useAdminDashboardOverview } from "@/modules/dashboard/hooks";
import { StatCard } from "@/shared/components/StatCard";

export function WorkspacesOverviewCards() {
	const { data, isPending, isError } = useAdminDashboardOverview();

	const cards = [
		{
			label: "Active workspaces",
			value: data
				? data.totalWorkspaces - data.archivedWorkspaces
				: undefined,
			icon: Building2,
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			label: "In trash",
			value: data?.archivedWorkspaces,
			icon: Trash2,
			iconClassName: "bg-amber-50 text-amber-600",
		},
		{
			label: "Teamspaces",
			value: data?.totalTeamspaces,
			icon: Layers,
			iconClassName: "bg-violet-50 text-violet-600",
		},
		{
			label: "Pages",
			value: data?.totalPages,
			icon: FileText,
			iconClassName: "bg-emerald-50 text-emerald-600",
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
		</div>
	);
}
