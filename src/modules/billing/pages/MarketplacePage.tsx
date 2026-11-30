import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/shared/components/PageHeader";

import { BillingCommissionPanel } from "../components/BillingCommissionPanel";
import { BillingMarketplaceSalesCards } from "../components/BillingMarketplaceSalesCards";
import { MarketplaceSalesTrendCard } from "../components/MarketplaceSalesTrendCard";
import { BillingMarketplaceSalesTable } from "../components/BillingMarketplaceSalesTable";
import { BillingReconciliationTable } from "../components/BillingReconciliationTable";
import { billingQueryKeys, useAdminReconciliationPurchases } from "../hooks";

const MARKETPLACE_TABS = ["sales", "reconcile", "commission"] as const;

type MarketplaceTab = (typeof MARKETPLACE_TABS)[number];

function isMarketplaceTab(value: string | null): value is MarketplaceTab {
	return MARKETPLACE_TABS.includes(value as MarketplaceTab);
}

export function MarketplacePage() {
	const t = useTranslations("billing.pages");
	const tNav = useTranslations("navigation");
	const [searchParams, setSearchParams] = useSearchParams();
	const queryClient = useQueryClient();

	const pendingQuery = useAdminReconciliationPurchases({ limit: 1 });
	const pendingReconciliation = pendingQuery.data?.total ?? 0;
	const defaultTab: MarketplaceTab =
		pendingReconciliation > 0 ? "reconcile" : "sales";

	const requestedTab = searchParams.get("tab");
	const activeTab: MarketplaceTab | null = isMarketplaceTab(requestedTab)
		? requestedTab
		: pendingQuery.isPending
			? null
			: defaultTab;

	const isRefreshing =
		useIsFetching({ queryKey: billingQueryKeys.all }) > 0;

	function handleRefresh() {
		void queryClient.invalidateQueries({
			queryKey: billingQueryKeys.all,
		});
	}

	function changeTab(value: string) {
		setSearchParams((current) => {
			const next = new URLSearchParams(current);
			next.set("tab", value);
			return next;
		});
	}

	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow={tNav("groups.operations")}
				title={tNav("items.marketplace")}
				description={t("marketplaceDescription")}
				actions={
					<Button
						variant='outline'
						disabled={isRefreshing}
						onClick={handleRefresh}
					>
						<RefreshCw
							className={cn(
								"size-4",
								isRefreshing && "animate-spin",
							)}
						/>

						{isRefreshing ? t("refreshing") : t("refresh")}
					</Button>
				}
			/>

			<BillingMarketplaceSalesCards />

			<MarketplaceSalesTrendCard />

			{activeTab ? (
				<Tabs
					value={activeTab}
					onValueChange={changeTab}
					className='gap-6'
				>
					<TabsList className='max-w-full justify-start overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
						<TabsTrigger value='sales'>{t("tabs.sales")}</TabsTrigger>

						<TabsTrigger value='reconcile'>
							{t("tabs.reconcile")}
							{pendingReconciliation > 0 ? (
								<span className='rounded-full bg-amber-100 px-1.5 text-xs font-medium text-amber-700'>
									{pendingReconciliation}
								</span>
							) : null}
						</TabsTrigger>

						<TabsTrigger value='commission'>
							{t("tabs.commission")}
						</TabsTrigger>
					</TabsList>

					<TabsContent value='sales'>
						<BillingMarketplaceSalesTable />
					</TabsContent>

					<TabsContent value='reconcile'>
						<BillingReconciliationTable />
					</TabsContent>

					<TabsContent value='commission' className='space-y-6'>
						<BillingCommissionPanel />
					</TabsContent>
				</Tabs>
			) : null}
		</div>
	);
}
