import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { billingApi } from "../api";
import type { AdminMarketplaceSaleListParams } from "../types";
import { billingQueryKeys } from "./billing-query-keys";

export function useAdminMarketplaceSales(
  params: AdminMarketplaceSaleListParams = {},
) {
  return useQuery({
    queryKey: billingQueryKeys.marketplaceSales(params),
    queryFn: () => billingApi.getMarketplaceSales(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}
