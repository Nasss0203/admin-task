import { useQuery } from "@tanstack/react-query";

import { usersApi } from "../api";
import { usersQueryKeys } from "./users-query-keys";

export function useAdminUser(userId: string | null) {
  return useQuery({
    queryKey: usersQueryKeys.detail(userId ?? ""),
    queryFn: () => {
      if (!userId) {
        throw new Error("User ID is required");
      }

      return usersApi.getUser(userId);
    },
    enabled: Boolean(userId),
    staleTime: 30_000,
  });
}

export function useAdminUserWorkspaces(userId: string | null) {
  return useQuery({
    queryKey: usersQueryKeys.workspaces(userId ?? ""),
    queryFn: () => {
      if (!userId) {
        throw new Error("User ID is required");
      }

      return usersApi.getUserWorkspaces(userId, { limit: 20 });
    },
    enabled: Boolean(userId),
    staleTime: 30_000,
  });
}
