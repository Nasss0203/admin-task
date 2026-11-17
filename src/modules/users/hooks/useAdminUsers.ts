import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { usersApi } from "../api";
import type { AdminUserListParams } from "../types";
import { usersQueryKeys } from "./users-query-keys";

export function useAdminUsers(params: AdminUserListParams = {}) {
  return useQuery({
    queryKey: usersQueryKeys.list(params),
    queryFn: () => usersApi.getUsers(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}
