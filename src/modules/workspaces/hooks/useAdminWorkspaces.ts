import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { workspacesApi } from "../api";
import type { AdminWorkspaceListParams } from "../types";
import { workspacesQueryKeys } from "./workspaces-query-keys";

export function useAdminWorkspaces(params: AdminWorkspaceListParams = {}) {
  return useQuery({
    queryKey: workspacesQueryKeys.list(params),
    queryFn: () => workspacesApi.getWorkspaces(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}
