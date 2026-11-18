import { FileText, Globe2, GlobeLock, Layers } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { formatNumber } from "@/modules/billing/utils/billing-formatters";

import { useAdminPublishedSitesOverview } from "../hooks";

export function PublishedSitesOverviewCards() {
	const { data } = useAdminPublishedSitesOverview();

	const count = (value: number | undefined) =>
		value === undefined ? "—" : formatNumber(value);

	const metrics = [
		{ label: "Sites", value: count(data?.sites), icon: Layers, color: "bg-blue-50 text-blue-600" },
		{ label: "Active", value: count(data?.active), icon: Globe2, color: "bg-emerald-50 text-emerald-600" },
		{ label: "Disabled", value: count(data?.disabled), icon: GlobeLock, color: "bg-slate-100 text-slate-600" },
		{ label: "Public pages", value: count(data?.publicPages), icon: FileText, color: "bg-violet-50 text-violet-600" },
	];

	return (
		<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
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
