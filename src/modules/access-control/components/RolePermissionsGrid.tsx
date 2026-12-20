import { Check, Minus } from "lucide-react";
import { useTranslations } from "use-intl";

import { Badge } from "@/components/ui/badge";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { codeLabel } from "@/i18n/code-label";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useAdminAccess } from "@/modules/auth/hooks";
import { useRoleLabel } from "@/modules/users/utils/use-role-label";
import type { AdminPermission } from "@/shared/permissions";

import { useAdminAccessRoles } from "../hooks";

const PERMISSION_AREAS = [
	"access",
	"ai",
	"audit",
	"billing",
	"dashboard",
	"jobs",
	"notifications",
	"sessions",
	"sites",
	"template-categories",
	"templates",
	"users",
	"workspaces",
] as const;

function permissionArea(permission: AdminPermission): string {
	return permission.split(".")[1] ?? permission;
}

/** Old display for an area without a translation. */
function fallbackAreaName(area: string): string {
	if (area === "ai") return "AI";

	return area.charAt(0).toUpperCase() + area.slice(1).replace(/-/g, " ");
}

function groupByArea(
	permissions: readonly AdminPermission[],
): [string, AdminPermission[]][] {
	const groups = new Map<string, AdminPermission[]>();

	for (const permission of permissions) {
		const area = permissionArea(permission);
		groups.set(area, [...(groups.get(area) ?? []), permission]);
	}

	return [...groups.entries()];
}

export function RolePermissionsGrid() {
	const roles = useAdminAccessRoles();
	const { data: access } = useAdminAccess();
	const t = useTranslations("accessControl.roles");
	const errorText = useApiErrorMessage();
	const roleLabel = useRoleLabel();

	if (roles.isPending) {
		return (
			<p className='py-10 text-center text-sm text-muted-foreground'>
				{t("loading")}
			</p>
		);
	}

	if (roles.isError) {
		return (
			<p className='py-10 text-center text-sm text-rose-600'>
				{errorText(roles.error, t("loadError"))}
			</p>
		);
	}

	return (
		<div className='grid gap-4 lg:grid-cols-2'>
			{roles.data.map((role) => (
				<Card key={role.systemRole} className='gap-0 py-0 shadow-none'>
					<CardHeader className='border-b py-4'>
						<CardTitle className='flex items-center gap-2'>
							{roleLabel(role.systemRole)}
							{access?.systemRole === role.systemRole ? (
								<Badge variant='secondary' className='font-normal'>
									{t("yourRole")}
								</Badge>
							) : null}
						</CardTitle>

						<CardDescription>
							{t("permissionCount", { count: role.permissions.length })}
						</CardDescription>
					</CardHeader>

					<CardContent className='space-y-4 p-5'>
						{groupByArea(role.permissions).map(([area, permissions]) => (
							<div key={area}>
								<p className='text-xs font-medium text-muted-foreground'>
									{codeLabel(
										PERMISSION_AREAS,
										area,
										(code) => t(`areas.${code}`),
										fallbackAreaName(area),
									)}
								</p>

								<ul className='mt-1.5 space-y-1'>
									{permissions.map((permission) => {
										const granted =
											access?.permissions.includes(permission) ?? false;

										return (
											<li
												key={permission}
												className='flex items-center gap-2 font-mono text-xs'
											>
												{granted ? (
													<Check
														className='size-3.5 text-emerald-600'
														aria-label={t("granted")}
													/>
												) : (
													<Minus
														className='size-3.5 text-muted-foreground'
														aria-label={t("notGranted")}
													/>
												)}
												{permission}
											</li>
										);
									})}
								</ul>
							</div>
						))}
					</CardContent>
				</Card>
			))}
		</div>
	);
}
