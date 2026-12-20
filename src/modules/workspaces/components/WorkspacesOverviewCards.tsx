import { Building2, FileText, Layers, Trash2 } from "lucide-react";
import { useTranslations } from "use-intl";

import { useFormat } from "@/i18n/use-format";
import { useAdminDashboardOverview } from "@/modules/dashboard/hooks";
import { StatCard } from "@/shared/components/StatCard";

export function WorkspacesOverviewCards() {
	const { data, isPending, isError } = useAdminDashboardOverview();
	const t = useTranslations("workspaces.overview");
	const format = useFormat();

	const cards = [
		{
			id: "active",
			label: t("active"),
			value: data
				? data.totalWorkspaces - data.archivedWorkspaces
				: undefined,
			icon: Building2,
			iconClassName: "bg-blue-50 text-blue-600",
		},
		{
			id: "trash",
			label: t("inTrash"),
			value: data?.archivedWorkspaces,
			icon: Trash2,
			iconClassName: "bg-amber-50 text-amber-600",
		},
		{
			id: "teamspaces",
			label: t("teamspaces"),
			value: data?.totalTeamspaces,
			icon: Layers,
			iconClassName: "bg-violet-50 text-violet-600",
		},
		{
			id: "pages",
			label: t("pages"),
			value: data?.totalPages,
			icon: FileText,
			iconClassName: "bg-emerald-50 text-emerald-600",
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
		</div>
	);
}
