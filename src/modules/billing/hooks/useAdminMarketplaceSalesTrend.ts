import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { TrendPeriodDays } from "@/shared/hooks/use-trend-period";

import { billingApi } from "../api";
import { billingQueryKeys } from "./billing-query-keys";

export function useAdminMarketplaceSalesTrend(days: TrendPeriodDays) {
  return useQuery({
    queryKey: billingQueryKeys.marketplaceSalesTrend(days),
    queryFn: () => billingApi.getMarketplaceSalesTrend(days),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}
