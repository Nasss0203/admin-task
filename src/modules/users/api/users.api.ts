import { apiClient } from "@/shared/api";

import type {
  AdminUserDetail,
  AdminUserList,
  AdminUserListParams,
  AdminUserRoleResult,
  AdminUserStatusResult,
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
};
