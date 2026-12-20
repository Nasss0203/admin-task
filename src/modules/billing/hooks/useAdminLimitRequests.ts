import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adminActionsQueryKeys } from "@/modules/security/hooks";

import { billingApi } from "../api";
import type { AdminLimitRequestStatus } from "../types";
import { billingQueryKeys } from "./billing-query-keys";

export function useAdminLimitRequests(
  status?: AdminLimitRequestStatus,
  enabled = true,
) {
  return useQuery({
    queryKey: billingQueryKeys.limitRequests(status),
    queryFn: () => billingApi.getLimitRequests(status),
    staleTime: 30_000,
    enabled,
  });
}

function useInvalidateAfterReview() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: billingQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: adminActionsQueryKeys.all }),
    ]);
}

export function useApproveAdminLimitRequest() {
  const invalidate = useInvalidateAfterReview();

  return useMutation({
    mutationFn: ({
      requestId,
      grantedAmount,
    }: {
      requestId: string;
      grantedAmount: number;
    }) => billingApi.approveLimitRequest(requestId, grantedAmount),

    onSettled: invalidate,
  });
}

export function useRejectAdminLimitRequest() {
  const invalidate = useInvalidateAfterReview();

  return useMutation({
    mutationFn: ({
      requestId,
      reason,
    }: {
      requestId: string;
      reason: string;
    }) => billingApi.rejectLimitRequest(requestId, reason),

    onSettled: invalidate,
  });
}

export function useRevokeAdminLimitRequest() {
  const invalidate = useInvalidateAfterReview();

  return useMutation({
    mutationFn: ({
      requestId,
      reason,
    }: {
      requestId: string;
      reason: string;
    }) => billingApi.revokeLimitRequest(requestId, reason),

    onSettled: invalidate,
  });
}
