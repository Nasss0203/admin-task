import type {
  PaginatedResult,
  PaginationParams,
} from "@/shared/types/pagination.types";

export type SystemRole = "USER" | "SYSTEM_ADMIN" | "SUPER_ADMIN";

export interface AdminUserSummary {
  id: string;
  email: string;
  contactEmail: string | null;
  username: string;
  systemRole: SystemRole;
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: string;
}

export interface AdminUserListParams extends PaginationParams {
  isActive?: boolean;
  systemRole?: SystemRole;
}

export type AdminUserList = PaginatedResult<AdminUserSummary>;

export interface AdminUserDetail extends AdminUserSummary {
  avatarUrl: string | null;
  updatedAt: string;
}

export interface AdminUserWorkspace {
  workspaceId: string;
  name: string;
  icon: string | null;
  membershipType: "MEMBER" | "GUEST";
  roleName: "OWNER" | "MEMBER" | null;
  joinedAt: string;
  lastOpenedAt: string | null;
  workspaceDeletedAt: string | null;
}

export type AdminUserWorkspaceList = PaginatedResult<AdminUserWorkspace>;

export interface AdminUserStatusResult {
  id: string;
  isActive: boolean;
  updatedAt: string;
}

export type InvitableSystemRole = Exclude<SystemRole, "USER">;

export interface InviteAdminInput {
  email: string;
  accountName?: string;
  systemRole: InvitableSystemRole;
}

export interface AdminInvitationResult {
  id: string;
  email: string;
  contactEmail: string;
  username: string;
  systemRole: SystemRole;
  activationExpiresAt: string;
  invitationSent: boolean;
}

export interface AdminUserRoleResult {
  id: string;
  systemRole: SystemRole;
  updatedAt: string;
}
