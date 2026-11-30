import { FileText, Globe2, GlobeLock, Layers } from "lucide-react";
import { useTranslations } from "use-intl";

import { useFormat } from "@/i18n/use-format";
import { StatCard } from "@/shared/components/StatCard";

import { useAdminPublishedSitesOverview } from "../hooks";

export function PublishedSitesOverviewCards() {
	const t = useTranslations("publishedSites.overview");
	const format = useFormat();
	const { data } = useAdminPublishedSitesOverview();

	const count = (value: number | undefined) =>
		value === undefined ? "—" : format.number(value);

	const metrics = [
		{ label: t("sites"), value: count(data?.sites), icon: Layers, iconClassName: "bg-blue-50 text-blue-600" },
		{ label: t("active"), value: count(data?.active), icon: Globe2, iconClassName: "bg-emerald-50 text-emerald-600" },
		{ label: t("disabled"), value: count(data?.disabled), icon: GlobeLock, iconClassName: "bg-slate-100 text-slate-600" },
		{ label: t("publicPages"), value: count(data?.publicPages), icon: FileText, iconClassName: "bg-violet-50 text-violet-600" },
	];

	return (
		<div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
			{metrics.map((metric) => (
				<StatCard key={metric.label} {...metric} />
			))}
		</div>
	);
}
