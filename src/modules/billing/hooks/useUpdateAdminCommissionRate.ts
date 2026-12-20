import { useMutation, useQueryClient } from "@tanstack/react-query";

import { billingApi } from "../api";
import type { UpdateAdminMarketplaceCommissionRateInput } from "../types";
import { billingQueryKeys } from "./billing-query-keys";

export function useUpdateAdminCommissionRate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateAdminMarketplaceCommissionRateInput) =>
      billingApi.updateCommissionRate(input),

    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: billingQueryKeys.commissionRate(),
      });
    },
  });
}
