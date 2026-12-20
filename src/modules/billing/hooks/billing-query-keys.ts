import type {
  AdminBillingPaymentOrderListParams,
  AdminBillingPlanListParams,
  AdminBillingSubscriptionListParams,
  AdminBillingWebhookEventListParams,
  AdminLimitRequestStatus,
  AdminMarketplaceSaleListParams,
  AdminReconciliationPurchaseListParams,
} from "../types";

export const billingQueryKeys = {
  all: ["admin", "billing"] as const,

  overview: () => [...billingQueryKeys.all, "overview"] as const,

  revenueTrend: (days: number) =>
    [...billingQueryKeys.all, "revenue-trend", days] as const,

  subscriptions: (params: AdminBillingSubscriptionListParams) =>
    [...billingQueryKeys.all, "subscriptions", params] as const,

  plansRoot: () => [...billingQueryKeys.all, "plans"] as const,

  planLists: () => [...billingQueryKeys.plansRoot(), "list"] as const,

  plans: (params: AdminBillingPlanListParams) =>
    [...billingQueryKeys.planLists(), params] as const,

  plan: (planId: string) =>
    [...billingQueryKeys.plansRoot(), "detail", planId] as const,

  paymentOrders: (params: AdminBillingPaymentOrderListParams) =>
    [...billingQueryKeys.all, "payment-orders", params] as const,

  webhookEvents: (params: AdminBillingWebhookEventListParams) =>
    [...billingQueryKeys.all, "webhook-events", params] as const,

  commissionRate: () => [...billingQueryKeys.all, "commission-rate"] as const,

  marketplaceSalesOverview: () =>
    [...billingQueryKeys.all, "marketplace-sales", "overview"] as const,

  marketplaceSalesTrend: (days: number) =>
    [...billingQueryKeys.all, "marketplace-sales", "trend", days] as const,

  marketplaceSales: (params: AdminMarketplaceSaleListParams) =>
    [...billingQueryKeys.all, "marketplace-sales", "list", params] as const,

  reconciliationPurchases: (params: AdminReconciliationPurchaseListParams) =>
    [...billingQueryKeys.all, "reconciliation-purchases", params] as const,

  limitRequests: (status?: AdminLimitRequestStatus) =>
    [...billingQueryKeys.all, "limit-requests", status ?? "ALL"] as const,
};
