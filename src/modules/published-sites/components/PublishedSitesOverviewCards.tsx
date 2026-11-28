import { FileText, Globe2, GlobeLock, Layers } from "lucide-react";

import { formatNumber } from "@/modules/billing/utils/billing-formatters";
import { StatCard } from "@/shared/components/StatCard";

import { useAdminPublishedSitesOverview } from "../hooks";

export function PublishedSitesOverviewCards() {
	const { data } = useAdminPublishedSitesOverview();

	const count = (value: number | undefined) =>
		value === undefined ? "—" : formatNumber(value);

	const metrics = [
		{ label: "Sites", value: count(data?.sites), icon: Layers, iconClassName: "bg-blue-50 text-blue-600" },
		{ label: "Active", value: count(data?.active), icon: Globe2, iconClassName: "bg-emerald-50 text-emerald-600" },
		{ label: "Disabled", value: count(data?.disabled), icon: GlobeLock, iconClassName: "bg-slate-100 text-slate-600" },
		{ label: "Public pages", value: count(data?.publicPages), icon: FileText, iconClassName: "bg-violet-50 text-violet-600" },
	];

	return (
		<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
			{metrics.map((metric) => (
				<StatCard key={metric.label} {...metric} />
			))}
		</div>
	);
}
