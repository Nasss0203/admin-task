import { apiClient } from "@/shared/api";

import type {
  AdminUserDetail,
  AdminUserList,
  AdminUserListParams,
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
};
