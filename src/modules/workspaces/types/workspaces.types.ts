import type {
  PaginatedResult,
  PaginationParams,
} from "@/shared/types/pagination.types";

export interface AdminWorkspaceOwner {
  id: string;
  email: string;
  username: string;
}

export interface AdminWorkspaceSummary {
  id: string;
  name: string;
  slug: string;
  owner: AdminWorkspaceOwner | null;
  memberCount: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export type AdminWorkspaceStatusFilter = "ACTIVE" | "TRASHED" | "ALL";

export interface AdminWorkspaceListParams extends PaginationParams {
  status?: AdminWorkspaceStatusFilter;
}

export type AdminWorkspaceList = PaginatedResult<AdminWorkspaceSummary>;

export interface AdminWorkspaceDetail extends AdminWorkspaceSummary {
  createdBy: string | null;
  teamspaceCount: number;
  deletedBy: AdminWorkspaceOwner | null;
}

export type WorkspaceMemberRole = "OWNER" | "MEMBER";

export interface AdminWorkspaceMember {
  userId: string;
  email: string;
  username: string;
  avatarUrl: string | null;
  roleName: WorkspaceMemberRole;
  isActive: boolean;
  joinedAt: string;
  lastOpenedAt: string | null;
}

export type AdminWorkspaceMemberList = PaginatedResult<AdminWorkspaceMember>;

export type TeamspaceVisibility = "OPEN" | "CLOSED" | "PRIVATE";

export interface AdminWorkspaceTeamspace {
  id: string;
  workspaceId: string;
  name: string;
  visibility: TeamspaceVisibility;
  createdBy: string | null;
  memberCount: number;
  pageCount: number;
  createdAt: string;
  updatedAt: string;
}

export type AdminWorkspaceTeamspaceList =
  PaginatedResult<AdminWorkspaceTeamspace>;

export interface AdminWorkspacePage {
  id: string;
  workspaceId: string;
  teamspaceId: string | null;
  parentPageId: string | null;
  title: string;
  slug: string | null;
  icon: string | null;
  coverUrl: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminWorkspacePageListParams extends PaginationParams {
  teamspaceId?: string;
}

export type AdminWorkspacePageList = PaginatedResult<AdminWorkspacePage>;

export interface AdminWorkspaceUsageFeature {
  code: string;
  name: string;
  valueType: "BOOLEAN" | "NUMBER" | "STRING";
  limit: boolean | number | string;
  usage: number | null;
}

export interface AdminWorkspaceUsage {
  workspaceId: string;
  plan: { id: string; code: string; name: string };
  periodStart: string | null;
  periodEnd: string | null;
  usagePeriod: { start: string; end: string };
  features: AdminWorkspaceUsageFeature[];
}
