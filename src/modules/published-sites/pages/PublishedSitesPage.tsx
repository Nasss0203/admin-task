import { useTranslations } from "use-intl";

import { Card, CardContent } from "@/components/ui/card";
import { useAdminAccess } from "@/modules/auth/hooks";
import { PageHeader } from "@/shared/components/PageHeader";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { PublishedSitesOverviewCards } from "../components/PublishedSitesOverviewCards";
import { PublishedSitesTable } from "../components/PublishedSitesTable";

export function PublishedSitesPage() {
	const t = useTranslations("publishedSites.page");
	const tCommon = useTranslations("common");
	const access = useAdminAccess();
	const canRead =
		access.data?.permissions.includes(ADMIN_PERMISSIONS.SITES_READ) ?? false;

	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow={t("eyebrow")}
				title={t("title")}
				description={t("description")}
			/>

			{access.isPending || !canRead ? (
				<Card className='py-0 shadow-none'>
					<CardContent className='p-10 text-center text-sm text-muted-foreground'>
						{access.isPending ? tCommon("loading") : t("noPermission")}
					</CardContent>
				</Card>
			) : (
				<>
					<PublishedSitesOverviewCards />
					<PublishedSitesTable />
				</>
			)}
		</div>
	);
}
