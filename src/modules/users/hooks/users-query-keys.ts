import type { AdminUserListParams } from "../types";

export const usersQueryKeys = {
  all: ["admin", "users"] as const,

  lists: () => [...usersQueryKeys.all, "list"] as const,

  list: (params: AdminUserListParams) =>
    [...usersQueryKeys.lists(), params] as const,

  detail: (userId: string) =>
    [...usersQueryKeys.all, "detail", userId] as const,

  workspaces: (userId: string) =>
    [...usersQueryKeys.detail(userId), "workspaces"] as const,
};
