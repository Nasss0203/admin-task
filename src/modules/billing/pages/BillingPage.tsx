import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { RefreshCw, Webhook } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/shared/components/PageHeader";

import { BillingOverviewCards } from "../components/BillingOverviewCards";
import { BillingPaymentOrdersTable } from "../components/BillingPaymentOrdersTable";
import { BillingPlansTable } from "../components/BillingPlansTable";
import { BillingRevenueTrendCard } from "../components/BillingRevenueTrendCard";
import { BillingSubscriptionsTable } from "../components/BillingSubscriptionsTable";
import { BillingWebhookEventsTable } from "../components/BillingWebhookEventsTable";
import { billingQueryKeys, useAdminBillingOverview } from "../hooks";

const TABS = [
	"subscriptions",
	"plans",
	"payment-orders",
	"webhook-events",
] as const;

type BillingTab = (typeof TABS)[number];

function isBillingTab(value: string | null): value is BillingTab {
	return TABS.includes(value as BillingTab);
}

export function BillingPage() {
	const t = useTranslations("billing.pages");
	const tNav = useTranslations("navigation");
	const tCommon = useTranslations("common");
	const errorText = useApiErrorMessage();
	const [searchParams, setSearchParams] = useSearchParams();
	const requestedTab = searchParams.get("tab");
	const activeTab: BillingTab = isBillingTab(requestedTab)
		? requestedTab
		: "subscriptions";

	const queryClient = useQueryClient();
	const overviewQuery = useAdminBillingOverview();

	const billingRequestCount = useIsFetching({
		queryKey: billingQueryKeys.all,
	});

	const isRefreshing = billingRequestCount > 0;

	function handleRefresh() {
		void queryClient.invalidateQueries({
			queryKey: billingQueryKeys.all,
		});
	}

	function changeTab(value: string) {
		setSearchParams((current) => {
			const next = new URLSearchParams(current);
			if (value === "subscriptions") {
				next.delete("tab");
			} else {
				next.set("tab", value);
			}
			return next;
		});
	}

	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow={tNav("groups.operations")}
				title={tNav("items.billing")}
				description={t("billingDescription")}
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

			{overviewQuery.isError ? (
				<Card className='border-rose-200 bg-rose-50/50 shadow-none'>
					<CardContent className='flex flex-col gap-3 p-4 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between'>
						<span>
							{errorText(overviewQuery.error, t("overviewFailed"))}
						</span>

						<Button
							variant='outline'
							size='sm'
							onClick={() => void overviewQuery.refetch()}
						>
							{tCommon("tryAgain")}
						</Button>
					</CardContent>
				</Card>
			) : null}

			<BillingOverviewCards
				data={overviewQuery.data}
				isLoading={overviewQuery.isPending}
			/>

			<BillingRevenueTrendCard />

			<Tabs value={activeTab} onValueChange={changeTab}>
				<TabsList className='max-w-full justify-start overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
					<TabsTrigger value='subscriptions'>
						{t("tabs.subscriptions")}
					</TabsTrigger>

					<TabsTrigger value='plans'>{t("tabs.plans")}</TabsTrigger>

					<TabsTrigger value='payment-orders'>
						{t("tabs.paymentOrders")}
					</TabsTrigger>

					<TabsTrigger value='webhook-events'>
						<Webhook className='size-3.5' />
						{t("tabs.webhookEvents")}
					</TabsTrigger>
				</TabsList>
			</Tabs>

			{activeTab === "subscriptions" ? (
				<BillingSubscriptionsTable />
			) : null}

			{activeTab === "plans" ? <BillingPlansTable /> : null}

			{activeTab === "payment-orders" ? (
				<BillingPaymentOrdersTable />
			) : null}

			{activeTab === "webhook-events" ? (
				<BillingWebhookEventsTable />
			) : null}
		</div>
	);
}
