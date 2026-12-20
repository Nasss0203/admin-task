import type { PaginationParams } from "@/shared/types/pagination.types";

import type {
  AdminWorkspaceListParams,
  AdminWorkspacePageListParams,
} from "../types";

export const workspacesQueryKeys = {
  all: ["admin", "workspaces"] as const,

  lists: () => [...workspacesQueryKeys.all, "list"] as const,

  list: (params: AdminWorkspaceListParams) =>
    [...workspacesQueryKeys.lists(), params] as const,

  detail: (workspaceId: string) =>
    [...workspacesQueryKeys.all, "detail", workspaceId] as const,

  usage: (workspaceId: string) =>
    [...workspacesQueryKeys.detail(workspaceId), "usage"] as const,

  members: (workspaceId: string, params: PaginationParams) =>
    [...workspacesQueryKeys.detail(workspaceId), "members", params] as const,

  teamspaces: (workspaceId: string, params: PaginationParams) =>
    [...workspacesQueryKeys.detail(workspaceId), "teamspaces", params] as const,

  pages: (workspaceId: string, params: AdminWorkspacePageListParams) =>
    [...workspacesQueryKeys.detail(workspaceId), "pages", params] as const,
};
