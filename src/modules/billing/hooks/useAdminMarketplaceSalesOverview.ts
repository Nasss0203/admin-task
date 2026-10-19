import { useQuery } from "@tanstack/react-query";

import { billingApi } from "../api";
import { billingQueryKeys } from "./billing-query-keys";

export function useAdminMarketplaceSalesOverview() {
  return useQuery({
    queryKey: billingQueryKeys.marketplaceSalesOverview(),
    queryFn: () => billingApi.getMarketplaceSalesOverview(),
    staleTime: 30_000,
  });
}
