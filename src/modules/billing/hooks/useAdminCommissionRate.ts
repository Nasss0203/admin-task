import { useQuery } from "@tanstack/react-query";

import { billingApi } from "../api";
import { billingQueryKeys } from "./billing-query-keys";

export function useAdminCommissionRate() {
  return useQuery({
    queryKey: billingQueryKeys.commissionRate(),
    queryFn: () => billingApi.getCommissionRate(),
    staleTime: 30_000,
  });
}
