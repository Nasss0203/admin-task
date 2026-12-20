import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { TrendPeriodDays } from "@/shared/hooks/use-trend-period";

import { billingApi } from "../api";
import { billingQueryKeys } from "./billing-query-keys";

export function useAdminBillingRevenueTrend(days: TrendPeriodDays) {
  return useQuery({
    queryKey: billingQueryKeys.revenueTrend(days),
    queryFn: () => billingApi.getRevenueTrend(days),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}
