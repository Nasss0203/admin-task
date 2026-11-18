import { ArrowLeft, History, Trash2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime } from "@/modules/billing/utils/billing-formatters";
import { ApiError } from "@/shared/api";

import { WorkspaceDetailTabs } from "../components/WorkspaceDetailTabs";
import { WorkspaceUsageCard } from "../components/WorkspaceUsageCard";
import { useAdminWorkspace } from "../hooks";
import type { AdminWorkspaceDetail } from "../types";

function BackLink() {
	return (
		<Button asChild variant='ghost' size='sm' className='-ml-2'>
			<Link to='/workspaces'>
				<ArrowLeft className='size-4' />
				All workspaces
			</Link>
		</Button>
	);
}

function workspaceMeta(workspace: AdminWorkspaceDetail): string[] {
	const meta = [
		workspace.owner
			? `Owner ${workspace.owner.username} (${workspace.owner.email})`
			: "No owner",
	];

	if (workspace.createdBy && workspace.createdBy !== workspace.owner?.id) {
		meta.push(`Created by ${workspace.createdBy}`);
	}

	meta.push(`Created ${formatDateTime(workspace.createdAt)}`);

	return meta;
}

export function WorkspaceDetailPage() {
	const { workspaceId = "" } = useParams();
	const query = useAdminWorkspace(workspaceId);

	if (query.isPending) {
		return (
			<div className='space-y-4'>
				<BackLink />
				<p className='text-sm text-muted-foreground'>Loading workspace…</p>
			</div>
		);
	}

	if (query.isError) {
		const notFound =
			query.error instanceof ApiError &&
			(query.error.isNotFound || query.error.statusCode === 400);

		return (
			<div className='space-y-4'>
				<BackLink />
				<Card className='py-0 shadow-none'>
					<CardContent className='p-10 text-center'>
						<p className='font-semibold'>
							{notFound ? "Workspace not found" : "Unable to load workspace"}
						</p>
						<p className='mt-1 text-sm text-muted-foreground'>
							{notFound
								? "The link may be wrong."
								: query.error instanceof Error
									? query.error.message
									: "Please try again."}
						</p>
					</CardContent>
				</Card>
			</div>
		);
	}

	const workspace = query.data;

	return (
		<div className='space-y-6'>
			<BackLink />

			{workspace.deletedAt ? (
				<div className='flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800'>
					<Trash2 className='size-4 shrink-0' />
					<span>
						In trash since {formatDateTime(workspace.deletedAt)}
						{workspace.deletedBy
							? ` by ${workspace.deletedBy.username} (${workspace.deletedBy.email})`
							: ""}
					</span>
				</div>
			) : null}

			<div className='flex flex-wrap items-center gap-4'>
				<Avatar className='size-12 rounded-xl'>
					<AvatarFallback className='rounded-xl bg-primary/10 font-semibold text-primary'>
						{workspace.name.slice(0, 2).toUpperCase()}
					</AvatarFallback>
				</Avatar>

				<div className='min-w-0'>
					<h1 className='truncate text-2xl font-semibold tracking-tight'>
						{workspace.name}
					</h1>
					<p className='font-mono text-xs text-muted-foreground'>
						{workspace.slug}
					</p>
					<p className='mt-1 text-sm text-muted-foreground'>
						{workspaceMeta(workspace).join(" · ")}
					</p>
				</div>

				<Button asChild variant='outline' size='sm' className='ml-auto'>
					<Link to={`/security?workspaceId=${workspace.id}`}>
						<History className='size-4' />
						View activity
					</Link>
				</Button>
			</div>

			<WorkspaceUsageCard workspaceId={workspace.id} />

			<WorkspaceDetailTabs workspace={workspace} />
		</div>
	);
}
