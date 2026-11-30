import { useTranslations } from "use-intl";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/shared/components/PageHeader";

import { AccessControlOverviewCards } from "../components/AccessControlOverviewCards";
import { AdminAccountsTable } from "../components/AdminAccountsTable";
import { RolePermissionsGrid } from "../components/RolePermissionsGrid";

export function AccessControlPage() {
	const t = useTranslations("accessControl");

	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow={t("eyebrow")}
				title={t("title")}
				description={t("description")}
			/>

			<AccessControlOverviewCards />

			<Tabs defaultValue='admins' className='gap-4'>
				<TabsList>
					<TabsTrigger value='admins'>{t("tabs.admins")}</TabsTrigger>
					<TabsTrigger value='roles'>{t("tabs.roles")}</TabsTrigger>
				</TabsList>

				<TabsContent value='admins'>
					<AdminAccountsTable />
				</TabsContent>

				<TabsContent value='roles'>
					<RolePermissionsGrid />
				</TabsContent>
			</Tabs>
		</div>
	);
}
