import { useSearchParams } from "react-router-dom";
import { useTranslations } from "use-intl";

import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdminAccess } from "@/modules/auth/hooks";
import { PageHeader } from "@/shared/components/PageHeader";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { ActivityLogTable } from "../components/ActivityLogTable";
import { AdminActionsTable } from "../components/AdminActionsTable";
import { LoginAttemptsTable } from "../components/LoginAttemptsTable";
import { SessionsOverviewCards } from "../components/SessionsOverviewCards";
import { SessionsTable } from "../components/SessionsTable";

const TABS = ["activity", "sessions", "sign-ins", "admin-actions"] as const;

type SecurityTab = (typeof TABS)[number];

function isSecurityTab(value: string | null): value is SecurityTab {
	return TABS.includes(value as SecurityTab);
}

export function SecurityPage() {
	const t = useTranslations("security.page");
	const tCommon = useTranslations("common");
	const access = useAdminAccess();
	const canRead =
		access.data?.permissions.includes(ADMIN_PERMISSIONS.AUDIT_READ) ?? false;

	const [searchParams, setSearchParams] = useSearchParams();
	const requestedTab = searchParams.get("tab");
	const tab: SecurityTab = isSecurityTab(requestedTab) ? requestedTab : "activity";

	function changeTab(value: string) {
		setSearchParams(value === "activity" ? {} : { tab: value });
	}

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
				<Tabs value={tab} onValueChange={changeTab} className='gap-4'>
					<TabsList>
						<TabsTrigger value='activity'>{t("tabs.activity")}</TabsTrigger>
						<TabsTrigger value='sessions'>{t("tabs.sessions")}</TabsTrigger>
						<TabsTrigger value='sign-ins'>{t("tabs.signIns")}</TabsTrigger>
						<TabsTrigger value='admin-actions'>{t("tabs.adminActions")}</TabsTrigger>
					</TabsList>

					<TabsContent value='activity'>
						<ActivityLogTable />
					</TabsContent>

					<TabsContent value='sessions' className='space-y-4'>
						<SessionsOverviewCards />
						<SessionsTable />
					</TabsContent>

					<TabsContent value='sign-ins'>
						<LoginAttemptsTable />
					</TabsContent>

					<TabsContent value='admin-actions'>
						<AdminActionsTable />
					</TabsContent>
				</Tabs>
			)}
		</div>
	);
}
