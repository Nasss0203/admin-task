import { LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslations } from "use-intl";

import { Badge } from "@/components/ui/badge";
import { useFormat } from "@/i18n/use-format";

import { useAdminUserWorkspaces } from "../hooks";
import type { AdminUserWorkspace } from "../types";

function membershipKey(
	workspace: AdminUserWorkspace,
): "guest" | "owner" | "member" {
	if (workspace.membershipType === "GUEST") return "guest";
	return workspace.roleName === "OWNER" ? "owner" : "member";
}

export function UserWorkspacesSection({ userId }: { userId: string }) {
	const workspacesQuery = useAdminUserWorkspaces(userId);
	const result = workspacesQuery.data;
	const t = useTranslations("users.workspaces");
	const format = useFormat();

	return (
		<section className='space-y-2'>
			<div className='flex items-baseline justify-between gap-2'>
				<h3 className='text-sm font-semibold'>{t("title")}</h3>
				{result && result.total > 0 ? (
					<span className='text-xs text-muted-foreground'>
						{result.total > result.items.length
							? t("showing", {
									shown: result.items.length,
									total: result.total,
								})
							: t("total", { total: result.total })}
					</span>
				) : null}
			</div>

			{workspacesQuery.isPending ? (
				<div className='flex justify-center py-4 text-muted-foreground'>
					<LoaderCircle className='size-4 animate-spin' />
				</div>
			) : workspacesQuery.isError ? (
				<p className='text-sm text-destructive'>{t("loadError")}</p>
			) : workspacesQuery.data.items.length === 0 ? (
				<p className='text-sm text-muted-foreground'>
					{t("empty")}
				</p>
			) : (
				<ul className='max-h-64 divide-y overflow-y-auto rounded-md border text-sm'>
					{workspacesQuery.data.items.map((workspace) => (
						<li
							key={workspace.workspaceId}
							className='flex items-start justify-between gap-3 px-3 py-2'
						>
							<div className='min-w-0'>
								<Link
									to={`/workspaces/${workspace.workspaceId}`}
									className='flex items-center gap-1.5 font-medium hover:underline'
								>
									<span aria-hidden='true'>
										{workspace.icon ?? workspace.name.slice(0, 1).toUpperCase()}
									</span>
									<span className='truncate'>{workspace.name}</span>
								</Link>
								<p className='text-xs text-muted-foreground'>
									{t("joinedOn", { date: format.dateTime(workspace.joinedAt) })}
									{" · "}
									{workspace.lastOpenedAt
										? t("lastOpenedOn", {
												date: format.dateTime(workspace.lastOpenedAt),
											})
										: t("neverOpened")}
								</p>
							</div>

							<div className='flex shrink-0 flex-col items-end gap-1'>
								<Badge variant='secondary' className='font-normal'>
									{t(membershipKey(workspace))}
								</Badge>
								{workspace.workspaceDeletedAt ? (
									<Badge variant='outline' className='font-normal text-destructive'>
										{t("inTrash")}
									</Badge>
								) : null}
							</div>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}
