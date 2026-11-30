import { useTranslations } from "use-intl";

import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useAdminAccess } from "@/modules/auth/hooks";
import { PageHeader } from "@/shared/components/PageHeader";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { MarketplaceTemplatesOverviewCards } from "../components/MarketplaceTemplatesOverviewCards";
import { MarketplaceTemplatesTable } from "../components/MarketplaceTemplatesTable";
import { TemplateCategoriesPanel } from "../components/TemplateCategoriesPanel";
import { useAdminTemplateCategories } from "../hooks";

function MessageCard({ message, tone }: { message: string; tone?: "error" }) {
	return (
		<Card className='py-0 shadow-none'>
			<CardContent
				className={`p-10 text-center text-sm ${tone === "error" ? "text-rose-600" : "text-muted-foreground"}`}
			>
				{message}
			</CardContent>
		</Card>
	);
}

export function TemplatesPage() {
	const t = useTranslations("templates.page");
	const tCommon = useTranslations("common");
	const errorText = useApiErrorMessage();
	const access = useAdminAccess();
	const permissions = access.data?.permissions ?? [];
	const canReadTemplates = permissions.includes(ADMIN_PERMISSIONS.TEMPLATES_READ);
	const canReadCategories = permissions.includes(
		ADMIN_PERMISSIONS.TEMPLATE_CATEGORIES_READ,
	);
	const categoriesQuery = useAdminTemplateCategories(canReadCategories);
	const categories = categoriesQuery.data ?? [];

	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow={t("eyebrow")}
				title={t("title")}
				description={t("description")}
			/>

			{access.isPending ? (
				<MessageCard message={tCommon("loading")} />
			) : (
				<Tabs defaultValue='templates' className='gap-6'>
					<TabsList>
						<TabsTrigger value='templates'>{t("tabs.templates")}</TabsTrigger>
						<TabsTrigger value='categories'>{t("tabs.categories")}</TabsTrigger>
					</TabsList>

					<TabsContent value='templates' className='space-y-6'>
						{canReadTemplates ? (
							<>
								<MarketplaceTemplatesOverviewCards />
								<MarketplaceTemplatesTable categories={categories} />
							</>
						) : (
							<MessageCard message={t("noTemplatePermission")} />
						)}
					</TabsContent>

					<TabsContent value='categories'>
						{!canReadCategories ? (
							<MessageCard message={t("noCategoryPermission")} />
						) : categoriesQuery.isPending ? (
							<MessageCard message={t("loadingCategories")} />
						) : categoriesQuery.isError ? (
							<MessageCard
								tone='error'
								message={errorText(
									categoriesQuery.error,
									t("categoriesLoadError"),
								)}
							/>
						) : (
							<TemplateCategoriesPanel
								categories={categories}
								isFetching={categoriesQuery.isFetching}
								canCreate={permissions.includes(
									ADMIN_PERMISSIONS.TEMPLATE_CATEGORIES_CREATE,
								)}
								canUpdate={permissions.includes(
									ADMIN_PERMISSIONS.TEMPLATE_CATEGORIES_UPDATE,
								)}
							/>
						)}
					</TabsContent>
				</Tabs>
			)}
		</div>
	);
}
