import { KeyRound, ShieldCheck, Users } from "lucide-react";

import { useTranslations } from "use-intl";

import { useFormat } from "@/i18n/use-format";
import { StatCard } from "@/shared/components/StatCard";

import { useAdminSessionsOverview } from "../hooks";

export function SessionsOverviewCards() {
	const t = useTranslations("security.overview");
	const format = useFormat();
	const { data } = useAdminSessionsOverview();

	const count = (value: number | undefined) =>
		value === undefined ? "—" : format.number(value);

	const metrics = [
		{ label: t("openSessions"), value: count(data?.activeSessions), icon: KeyRound, iconClassName: "bg-blue-50 text-blue-600" },
		{ label: t("signedInUsers"), value: count(data?.usersWithSessions), icon: Users, iconClassName: "bg-emerald-50 text-emerald-600" },
		{ label: t("adminSessions"), value: count(data?.adminSessions), icon: ShieldCheck, iconClassName: "bg-violet-50 text-violet-600" },
	];

	return (
		<div className='grid gap-4 sm:grid-cols-3'>
			{metrics.map((metric) => (
				<StatCard key={metric.label} {...metric} />
			))}
		</div>
	);
}
