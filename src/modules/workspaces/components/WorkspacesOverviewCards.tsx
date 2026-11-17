import { Building2, FileText, Layers, Trash2 } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { useAdminDashboardOverview } from "@/modules/dashboard/hooks";

export function WorkspacesOverviewCards() {
	const { data, isPending, isError } = useAdminDashboardOverview();

	const cards = [
		{
			label: "Active workspaces",
			value: data
				? data.totalWorkspaces - data.archivedWorkspaces
				: undefined,
			icon: Building2,
			color: "bg-blue-50 text-blue-600",
		},
		{
			label: "In trash",
			value: data?.archivedWorkspaces,
			icon: Trash2,
			color: "bg-amber-50 text-amber-600",
		},
		{
			label: "Teamspaces",
			value: data?.totalTeamspaces,
			icon: Layers,
			color: "bg-violet-50 text-violet-600",
		},
		{
			label: "Pages",
			value: data?.totalPages,
			icon: FileText,
			color: "bg-emerald-50 text-emerald-600",
		},
	];

	return (
		<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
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
