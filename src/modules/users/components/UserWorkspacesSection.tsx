import { LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/modules/billing/utils/billing-formatters";

import { useAdminUserWorkspaces } from "../hooks";
import type { AdminUserWorkspace } from "../types";

function membershipLabel(workspace: AdminUserWorkspace): string {
	if (workspace.membershipType === "GUEST") return "Guest";
	return workspace.roleName === "OWNER" ? "Owner" : "Member";
}

export function UserWorkspacesSection({ userId }: { userId: string }) {
	const workspacesQuery = useAdminUserWorkspaces(userId);
	const result = workspacesQuery.data;

	return (
		<section className='space-y-2'>
			<div className='flex items-baseline justify-between gap-2'>
				<h3 className='text-sm font-semibold'>Workspaces</h3>
				{result && result.total > 0 ? (
					<span className='text-xs text-muted-foreground'>
						{result.total > result.items.length
							? `Showing ${result.items.length} of ${result.total}`
							: `${result.total} total`}
					</span>
				) : null}
			</div>

			{workspacesQuery.isPending ? (
				<div className='flex justify-center py-4 text-muted-foreground'>
					<LoaderCircle className='size-4 animate-spin' />
				</div>
			) : workspacesQuery.isError ? (
				<p className='text-sm text-destructive'>Unable to load workspaces</p>
			) : workspacesQuery.data.items.length === 0 ? (
				<p className='text-sm text-muted-foreground'>
					Not a member of any workspace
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
									Joined {formatDateTime(workspace.joinedAt)}
									{" · "}
									{workspace.lastOpenedAt
										? `Last opened ${formatDateTime(workspace.lastOpenedAt)}`
										: "Never opened"}
								</p>
							</div>

							<div className='flex shrink-0 flex-col items-end gap-1'>
								<Badge variant='secondary' className='font-normal'>
									{membershipLabel(workspace)}
								</Badge>
								{workspace.workspaceDeletedAt ? (
									<Badge variant='outline' className='font-normal text-destructive'>
										In trash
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
