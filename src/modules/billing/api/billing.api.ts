import { apiClient } from "@/shared/api";
import type { TrendPeriodDays } from "@/shared/hooks/use-trend-period";

import type {
  AdminBillingOverview,
  AdminBillingPaymentOrderList,
  AdminBillingRevenueTrend,
  AdminBillingPaymentOrderListParams,
  AdminBillingPlanDetail,
  AdminBillingPlanList,
  AdminBillingPlanListParams,
  AdminBillingSubscriptionList,
  AdminBillingSubscriptionListParams,
  AdminBillingWebhookEventList,
  AdminBillingWebhookEventListParams,
  AdminLimitRequest,
  AdminLimitRequestStatus,
  AdminMarketplaceCommissionRate,
  AdminMarketplaceCommissionSettings,
  AdminMarketplaceSaleList,
  AdminMarketplaceSaleListParams,
  AdminMarketplaceSalesOverview,
  AdminMarketplaceSalesTrend,
  AdminReconciliationPurchaseList,
  AdminReconciliationPurchaseListParams,
  AdminReconciliationResolution,
  ResolvedAdminReconciliation,
  CreateAdminBillingPlanPriceVersionInput,
  UpdateAdminBillingPlanInput,
  UpdateAdminMarketplaceCommissionRateInput,
} from "../types";
import { keepStripePrices } from "../utils/billing-formatters";

export const billingApi = {
  getOverview(): Promise<AdminBillingOverview> {
    return apiClient.get<AdminBillingOverview>("/admin/billing/overview");
  },

  getRevenueTrend(days: TrendPeriodDays): Promise<AdminBillingRevenueTrend> {
    return apiClient.get<AdminBillingRevenueTrend>(
      "/admin/billing/revenue-trend",
      { params: { days } },
    );
  },

  getSubscriptions(
    params: AdminBillingSubscriptionListParams = {},
  ): Promise<AdminBillingSubscriptionList> {
    return apiClient.get<AdminBillingSubscriptionList>(
      "/admin/billing/subscriptions",
      { params },
    );
  },

  async getPlans(
    params: AdminBillingPlanListParams = {},
  ): Promise<AdminBillingPlanList> {
    const plans = await apiClient.get<AdminBillingPlanList>(
      "/admin/billing/plans",
      { params },
    );
    return { ...plans, items: plans.items.map(keepStripePrices) };
  },

  async getPlan(planId: string): Promise<AdminBillingPlanDetail> {
    return keepStripePrices(
      await apiClient.get<AdminBillingPlanDetail>(
        `/admin/billing/plans/${encodeURIComponent(planId)}`,
      ),
    );
  },

  async updatePlan(
    planId: string,
    input: UpdateAdminBillingPlanInput,
  ): Promise<AdminBillingPlanDetail> {
    return keepStripePrices(
      await apiClient.patch<AdminBillingPlanDetail>(
        `/admin/billing/plans/${encodeURIComponent(planId)}`,
        input,
      ),
    );
  },

  async createPlanPriceVersion(
    planId: string,
    priceId: string,
    input: CreateAdminBillingPlanPriceVersionInput,
  ): Promise<AdminBillingPlanDetail> {
    return keepStripePrices(
      await apiClient.post<AdminBillingPlanDetail>(
        `/admin/billing/plans/${encodeURIComponent(
          planId,
        )}/prices/${encodeURIComponent(priceId)}/versions`,
        input,
      ),
    );
  },

  getPaymentOrders(
    params: AdminBillingPaymentOrderListParams = {},
  ): Promise<AdminBillingPaymentOrderList> {
    return apiClient.get<AdminBillingPaymentOrderList>(
      "/admin/billing/payment-orders",
      { params },
    );
  },

  getWebhookEvents(
    params: AdminBillingWebhookEventListParams = {},
  ): Promise<AdminBillingWebhookEventList> {
    return apiClient.get<AdminBillingWebhookEventList>(
      "/admin/billing/webhook-events",
      { params },
    );
  },

  getCommissionRate(): Promise<AdminMarketplaceCommissionSettings> {
    return apiClient.get<AdminMarketplaceCommissionSettings>(
      "/admin/marketplace/commission-rate",
    );
  },

  getMarketplaceSalesOverview(): Promise<AdminMarketplaceSalesOverview> {
    return apiClient.get<AdminMarketplaceSalesOverview>(
      "/admin/marketplace/sales/overview",
    );
  },

  getMarketplaceSalesTrend(
    days: TrendPeriodDays,
  ): Promise<AdminMarketplaceSalesTrend> {
    return apiClient.get<AdminMarketplaceSalesTrend>(
      "/admin/marketplace/sales/trend",
      { params: { days } },
    );
  },

  getReconciliationPurchases(
    params: AdminReconciliationPurchaseListParams = {},
  ): Promise<AdminReconciliationPurchaseList> {
    return apiClient.get<AdminReconciliationPurchaseList>(
      "/admin/marketplace/purchases",
      { params },
    );
  },

  resolveReconciliation(
    purchaseId: string,
    resolution: AdminReconciliationResolution,
  ): Promise<ResolvedAdminReconciliation> {
    return apiClient.post<ResolvedAdminReconciliation>(
      `/admin/marketplace/purchases/${purchaseId}/reconciliation`,
      { resolution },
    );
  },

  getLimitRequests(
    status?: AdminLimitRequestStatus,
  ): Promise<AdminLimitRequest[]> {
    return apiClient.get<AdminLimitRequest[]>("/admin/limit-requests", {
      params: status ? { status } : undefined,
    });
  },

  approveLimitRequest(
    requestId: string,
    grantedAmount: number,
  ): Promise<AdminLimitRequest> {
    return apiClient.post<AdminLimitRequest>(
      `/admin/limit-requests/${requestId}/approve`,
      { grantedAmount },
    );
  },

  rejectLimitRequest(
    requestId: string,
    reason: string,
  ): Promise<AdminLimitRequest> {
    return apiClient.post<AdminLimitRequest>(
      `/admin/limit-requests/${requestId}/reject`,
      { reason },
    );
  },

  revokeLimitRequest(
    requestId: string,
    reason: string,
  ): Promise<AdminLimitRequest> {
    return apiClient.post<AdminLimitRequest>(
      `/admin/limit-requests/${requestId}/revoke`,
      { reason },
    );
  },

  getMarketplaceSales(
    params: AdminMarketplaceSaleListParams = {},
  ): Promise<AdminMarketplaceSaleList> {
    return apiClient.get<AdminMarketplaceSaleList>("/admin/marketplace/sales", {
      params,
    });
  },

  updateCommissionRate(
    input: UpdateAdminMarketplaceCommissionRateInput,
  ): Promise<AdminMarketplaceCommissionRate> {
    return apiClient.put<AdminMarketplaceCommissionRate>(
      "/admin/marketplace/commission-rate",
      input,
    );
  },
};
