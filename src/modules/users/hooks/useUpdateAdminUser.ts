import { useMutation, useQueryClient } from "@tanstack/react-query";

import { dashboardQueryKeys } from "@/modules/dashboard/hooks/dashboard-query-keys";

import { usersApi } from "../api";
import type { InvitableSystemRole, SystemRole } from "../types";
import { usersQueryKeys } from "./users-query-keys";

function useRefreshUsersAfterChange() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: usersQueryKeys.all }),
      queryClient.invalidateQueries({
        queryKey: dashboardQueryKeys.overview(),
      }),
    ]);
}

export function useUpdateAdminUserStatus() {
  const refresh = useRefreshUsersAfterChange();

  return useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean }) =>
      usersApi.updateStatus(userId, isActive),
    onSuccess: refresh,
  });
}

export function useUpdateAdminUserRole() {
  const refresh = useRefreshUsersAfterChange();

  return useMutation({
    mutationFn: ({
      userId,
      systemRole,
    }: {
      userId: string;
      systemRole: SystemRole;
    }) => usersApi.updateRole(userId, systemRole),
    onSuccess: refresh,
  });
}

export function useInviteAdmin() {
  const refresh = useRefreshUsersAfterChange();

  return useMutation({
    mutationFn: ({
      email,
      systemRole,
    }: {
      email: string;
      systemRole: InvitableSystemRole;
    }) => usersApi.inviteAdmin(email, systemRole),
    onSuccess: refresh,
  });
}

export function useResendAdminInvitation() {
  return useMutation({
    mutationFn: (userId: string) => usersApi.resendInvitation(userId),
  });
}
