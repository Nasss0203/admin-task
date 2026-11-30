import { ArrowLeft, History, Trash2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useTranslations } from "use-intl";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";
import type { Formatters } from "@/i18n/format";
import { ApiError } from "@/shared/api";

import { WorkspaceDetailTabs } from "../components/WorkspaceDetailTabs";
import { WorkspaceUsageCard } from "../components/WorkspaceUsageCard";
import { useAdminWorkspace } from "../hooks";
import type { AdminWorkspaceDetail } from "../types";

function BackLink() {
	const t = useTranslations("workspaces.detail");

	return (
		<Button asChild variant='ghost' size='sm' className='-ml-2'>
			<Link to='/workspaces'>
				<ArrowLeft className='size-4' />
				{t("back")}
			</Link>
		</Button>
	);
}

function workspaceMeta(
	workspace: AdminWorkspaceDetail,
	t: ReturnType<typeof useTranslations<"workspaces.detail">>,
	format: Formatters,
): string[] {
	const meta = [
		workspace.owner
			? t("owner", {
					name: workspace.owner.username,
					email: workspace.owner.email,
				})
			: t("noOwner"),
	];

	if (workspace.createdBy && workspace.createdBy !== workspace.owner?.id) {
		meta.push(t("createdBy", { id: workspace.createdBy }));
	}

	meta.push(t("createdOn", { date: format.dateTime(workspace.createdAt) }));

	return meta;
}

export function WorkspaceDetailPage() {
	const { workspaceId = "" } = useParams();
	const query = useAdminWorkspace(workspaceId);
	const t = useTranslations("workspaces.detail");
	const format = useFormat();
	const errorText = useApiErrorMessage();

	if (query.isPending) {
		return (
			<div className='space-y-4'>
				<BackLink />
				<p className='text-sm text-muted-foreground'>{t("loading")}</p>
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
							{notFound ? t("notFound") : t("loadError")}
						</p>
						<p className='mt-1 text-sm text-muted-foreground'>
							{notFound
								? t("wrongLink")
								: errorText(query.error, t("tryAgain"))}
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
						{workspace.deletedBy
							? t("inTrashSinceBy", {
									date: format.dateTime(workspace.deletedAt),
									name: workspace.deletedBy.username,
									email: workspace.deletedBy.email,
								})
							: t("inTrashSince", {
									date: format.dateTime(workspace.deletedAt),
								})}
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
						{workspaceMeta(workspace, t, format).join(" · ")}
					</p>
				</div>

				<Button asChild variant='outline' size='sm' className='ml-auto'>
					<Link to={`/security?workspaceId=${workspace.id}`}>
						<History className='size-4' />
						{t("viewActivity")}
					</Link>
				</Button>
			</div>

			<WorkspaceUsageCard workspaceId={workspace.id} />

			<WorkspaceDetailTabs workspace={workspace} />
		</div>
	);
}
