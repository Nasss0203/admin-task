import { apiClient } from "@/shared/api";
import type { PaginationParams } from "@/shared/types/pagination.types";

import type {
  AdminWorkspaceDetail,
  AdminWorkspaceList,
  AdminWorkspaceListParams,
  AdminWorkspaceMemberList,
  AdminWorkspacePageList,
  AdminWorkspacePageListParams,
  AdminWorkspaceTeamspaceList,
  AdminWorkspaceUsage,
} from "../types";

function workspacePath(workspaceId: string, suffix = ""): string {
  return `/admin/workspaces/${encodeURIComponent(workspaceId)}${suffix}`;
}

export const workspacesApi = {
  getWorkspaces(
    params: AdminWorkspaceListParams = {},
  ): Promise<AdminWorkspaceList> {
    return apiClient.get<AdminWorkspaceList>("/admin/workspaces", { params });
  },

  getWorkspace(workspaceId: string): Promise<AdminWorkspaceDetail> {
    return apiClient.get<AdminWorkspaceDetail>(workspacePath(workspaceId));
  },

  getUsage(workspaceId: string): Promise<AdminWorkspaceUsage> {
    return apiClient.get<AdminWorkspaceUsage>(
      workspacePath(workspaceId, "/usage"),
    );
  },

  getMembers(
    workspaceId: string,
    params: PaginationParams,
  ): Promise<AdminWorkspaceMemberList> {
    return apiClient.get<AdminWorkspaceMemberList>(
      workspacePath(workspaceId, "/members"),
      { params },
    );
  },

  getTeamspaces(
    workspaceId: string,
    params: PaginationParams,
  ): Promise<AdminWorkspaceTeamspaceList> {
    return apiClient.get<AdminWorkspaceTeamspaceList>(
      workspacePath(workspaceId, "/teamspaces"),
      { params },
    );
  },

  getPages(
    workspaceId: string,
    params: AdminWorkspacePageListParams,
  ): Promise<AdminWorkspacePageList> {
    return apiClient.get<AdminWorkspacePageList>(
      workspacePath(workspaceId, "/pages"),
      { params },
    );
  },
};
