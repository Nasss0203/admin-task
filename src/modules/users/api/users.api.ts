import { apiClient } from "@/shared/api";

import type {
  AdminInvitationResult,
  AdminUserDetail,
  AdminUserList,
  AdminUserListParams,
  AdminUserRoleResult,
  AdminUserStatusResult,
  AdminUserWorkspaceList,
  InvitableSystemRole,
  SystemRole,
} from "../types";

export const usersApi = {
  getUsers(params: AdminUserListParams = {}): Promise<AdminUserList> {
    return apiClient.get<AdminUserList>("/admin/users", { params });
  },

  getUser(userId: string): Promise<AdminUserDetail> {
    return apiClient.get<AdminUserDetail>(
      `/admin/users/${encodeURIComponent(userId)}`,
    );
  },

  getUserWorkspaces(
    userId: string,
    params: { page?: number; limit?: number } = {},
  ): Promise<AdminUserWorkspaceList> {
    return apiClient.get<AdminUserWorkspaceList>(
      `/admin/users/${encodeURIComponent(userId)}/workspaces`,
      { params },
    );
  },

  updateStatus(
    userId: string,
    isActive: boolean,
  ): Promise<AdminUserStatusResult> {
    return apiClient.patch<AdminUserStatusResult>(
      `/admin/users/${encodeURIComponent(userId)}/status`,
      { isActive },
    );
  },

  updateRole(
    userId: string,
    systemRole: SystemRole,
  ): Promise<AdminUserRoleResult> {
    return apiClient.patch<AdminUserRoleResult>(
      `/admin/users/${encodeURIComponent(userId)}/role`,
      { systemRole },
    );
  },

  inviteAdmin(
    email: string,
    systemRole: InvitableSystemRole,
  ): Promise<AdminInvitationResult> {
    return apiClient.post<AdminInvitationResult>("/admin/users/invitations", {
      email,
      systemRole,
    });
  },

  resendInvitation(userId: string): Promise<AdminInvitationResult> {
    return apiClient.post<AdminInvitationResult>(
      `/admin/users/${encodeURIComponent(userId)}/invitations/resend`,
    );
  },
};
