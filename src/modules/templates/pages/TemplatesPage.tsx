import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
				eyebrow='Content catalog'
				title='Templates'
				description='Templates creators publish on the marketplace and the categories that group them.'
			/>

			{access.isPending ? (
				<MessageCard message='Loading…' />
			) : (
				<Tabs defaultValue='templates' className='gap-6'>
					<TabsList>
						<TabsTrigger value='templates'>Templates</TabsTrigger>
						<TabsTrigger value='categories'>Categories</TabsTrigger>
					</TabsList>

					<TabsContent value='templates' className='space-y-6'>
						{canReadTemplates ? (
							<>
								<MarketplaceTemplatesOverviewCards />
								<MarketplaceTemplatesTable categories={categories} />
							</>
						) : (
							<MessageCard message="You don't have permission to view marketplace templates." />
						)}
					</TabsContent>

					<TabsContent value='categories'>
						{!canReadCategories ? (
							<MessageCard message="You don't have permission to view template categories." />
						) : categoriesQuery.isPending ? (
							<MessageCard message='Loading categories…' />
						) : categoriesQuery.isError ? (
							<MessageCard
								tone='error'
								message={
									categoriesQuery.error instanceof Error
										? categoriesQuery.error.message
										: "Unable to load categories"
								}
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
