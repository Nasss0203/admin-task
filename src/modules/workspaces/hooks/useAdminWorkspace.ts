import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { ApiError } from "@/shared/api";
import type { PaginationParams } from "@/shared/types/pagination.types";

import { workspacesApi } from "../api";
import type { AdminWorkspacePageListParams } from "../types";
import { workspacesQueryKeys } from "./workspaces-query-keys";

export function useAdminWorkspace(workspaceId: string) {
  return useQuery({
    queryKey: workspacesQueryKeys.detail(workspaceId),
    queryFn: () => workspacesApi.getWorkspace(workspaceId),
    retry: (failureCount, error) =>
      !(error instanceof ApiError && error.statusCode < 500) &&
      failureCount < 1,
    staleTime: 30_000,
  });
}

export function useAdminWorkspaceUsage(workspaceId: string) {
  return useQuery({
    queryKey: workspacesQueryKeys.usage(workspaceId),
    queryFn: () => workspacesApi.getUsage(workspaceId),
    staleTime: 30_000,
  });
}

export function useAdminWorkspaceMembers(
  workspaceId: string,
  params: PaginationParams,
) {
  return useQuery({
    queryKey: workspacesQueryKeys.members(workspaceId, params),
    queryFn: () => workspacesApi.getMembers(workspaceId, params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useAdminWorkspaceTeamspaces(
  workspaceId: string,
  params: PaginationParams,
) {
  return useQuery({
    queryKey: workspacesQueryKeys.teamspaces(workspaceId, params),
    queryFn: () => workspacesApi.getTeamspaces(workspaceId, params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useAdminWorkspacePages(
  workspaceId: string,
  params: AdminWorkspacePageListParams,
) {
  return useQuery({
    queryKey: workspacesQueryKeys.pages(workspaceId, params),
    queryFn: () => workspacesApi.getPages(workspaceId, params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}
