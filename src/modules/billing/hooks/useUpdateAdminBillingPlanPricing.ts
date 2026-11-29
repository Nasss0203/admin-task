import { useMutation, useQueryClient } from "@tanstack/react-query";

import { billingApi } from "../api";
import type { UpdateAdminBillingPlanPricingInput } from "../types";
import { billingQueryKeys } from "./billing-query-keys";

export function useUpdateAdminBillingPlanPricing(planId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateAdminBillingPlanPricingInput) =>
      billingApi.updatePlanPricing(planId, input),

    onSuccess: (updatedPlan) => {
      queryClient.setQueryData(
        billingQueryKeys.plan(updatedPlan.id),
        updatedPlan,
      );

      void queryClient.invalidateQueries({
        queryKey: billingQueryKeys.planLists(),
      });
    },

    onError: () => {
      void queryClient.invalidateQueries({
        queryKey: billingQueryKeys.plan(planId),
      });
    },
  });
}
