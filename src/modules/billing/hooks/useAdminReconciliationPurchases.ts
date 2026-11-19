import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { adminActionsQueryKeys } from "@/modules/security/hooks";

import { billingApi } from "../api";
import type {
  AdminReconciliationPurchaseListParams,
  AdminReconciliationResolution,
} from "../types";
import { billingQueryKeys } from "./billing-query-keys";

export function useAdminReconciliationPurchases(
  params: AdminReconciliationPurchaseListParams = {},
) {
  return useQuery({
    queryKey: billingQueryKeys.reconciliationPurchases(params),
    queryFn: () => billingApi.getReconciliationPurchases(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useResolveAdminReconciliation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      purchaseId,
      resolution,
    }: {
      purchaseId: string;
      resolution: AdminReconciliationResolution;
    }) => billingApi.resolveReconciliation(purchaseId, resolution),

    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: billingQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: adminActionsQueryKeys.all }),
      ]),
  });
}
