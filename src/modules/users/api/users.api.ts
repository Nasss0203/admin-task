import { apiClient } from "@/shared/api";

import type { AdminUserList, AdminUserListParams } from "../types";

export const usersApi = {
  getUsers(params: AdminUserListParams = {}): Promise<AdminUserList> {
    return apiClient.get<AdminUserList>("/admin/users", { params });
  },
};
