import { ArrowLeft, ExternalLink } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { formatDateTime } from "@/modules/billing/utils/billing-formatters";
import { useAdminAccess } from "@/modules/auth/hooks";
import { ApiError } from "@/shared/api";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { SiteModerationPanel } from "../components/SiteModerationPanel";
import { useAdminPublishedSite } from "../hooks";
import type { AdminPublishedPageNotLiveReason } from "../types";

const NOT_LIVE_LABELS: Record<AdminPublishedPageNotLiveReason, string> = {
	SITE_DISABLED: "Site disabled",
	UNPUBLISHED: "Unpublished",
	PAGE_IN_TRASH: "Page in trash",
	NOT_REACHABLE: "Not reachable",
};

function BackLink() {
	return (
		<Button asChild variant='ghost' size='sm' className='-ml-2'>
			<Link to='/published-sites'>
				<ArrowLeft className='size-4' />
				All published sites
			</Link>
		</Button>
	);
}

function MessageCard({ title, description }: { title: string; description: string }) {
	return (
		<Card className='py-0 shadow-none'>
			<CardContent className='p-10 text-center'>
				<p className='font-semibold'>{title}</p>
				<p className='mt-1 text-sm text-muted-foreground'>{description}</p>
			</CardContent>
		</Card>
	);
}

export function PublishedSiteDetailPage() {
	const { siteId = "" } = useParams();
	const query = useAdminPublishedSite(siteId);
	const { data: access } = useAdminAccess();
	const canModerate =
		access?.permissions.includes(ADMIN_PERMISSIONS.SITES_MODERATE) ?? false;

	if (query.isPending) {
		return (
			<div className='space-y-4'>
				<BackLink />
				<p className='text-sm text-muted-foreground'>Loading site…</p>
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
				<MessageCard
					title={notFound ? "Site not found" : "Unable to load site"}
					description={
						notFound
							? "The link may be wrong."
							: query.error instanceof Error
								? query.error.message
								: "Please try again."
					}
				/>
			</div>
		);
	}

	const { site, pages } = query.data;
	const livePages = pages.filter((page) => page.live).length;

	const details = [
		{
			label: "Workspace",
			value: (
				<Link to={`/workspaces/${site.workspace.id}`} className='text-primary hover:underline'>
					{site.workspace.name}
				</Link>
			),
		},
		{ label: "Created by", value: `${site.creator.username} · ${site.creator.email}` },
		{ label: "Allow updates", value: site.allowUpdates ? "On" : "Off" },
		{ label: "Created", value: formatDateTime(site.createdAt) },
		{ label: "Disabled at", value: formatDateTime(site.disabledAt) },
		{ label: "Live pages", value: `${livePages} / ${pages.length}` },
	];

	return (
		<div className='space-y-6'>
			<BackLink />

			<Card className='py-0 shadow-none'>
				<CardContent className='space-y-5 p-6'>
					<div className='flex flex-wrap items-start justify-between gap-3'>
						<div className='min-w-0'>
							<div className='flex items-center gap-2'>
								<h1 className='font-mono text-xl font-semibold'>{site.subdomain}</h1>
								{site.url ? (
									<a
										href={site.url}
										target='_blank'
										rel='noopener noreferrer'
										aria-label={`Open ${site.subdomain}`}
										className='text-muted-foreground hover:text-foreground'
									>
										<ExternalLink className='size-4' />
									</a>
								) : null}
							</div>
							<p className='mt-1 text-sm text-muted-foreground'>
								{site.rootPage.title || "Untitled"}
							</p>
						</div>

						{site.moderation ? (
							<StatusBadge status='failed' label='Removed by admin' />
						) : site.disabledAt ? (
							<StatusBadge status='suspended' label='Disabled' />
						) : (
							<StatusBadge status='active' label='Active' />
						)}
					</div>

					<dl className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
						{details.map(({ label, value }) => (
							<div key={label}>
								<dt className='text-xs text-muted-foreground'>{label}</dt>
								<dd className='mt-1 text-sm'>{value}</dd>
							</div>
						))}
					</dl>
				</CardContent>
			</Card>

			<SiteModerationPanel site={site} canModerate={canModerate} />

			<Card className='gap-0 overflow-hidden py-0 shadow-none'>
				<CardHeader className='border-b py-4'>
					<CardTitle>Published pages</CardTitle>
					<CardDescription>
						Live means visitors can open the page right now.
					</CardDescription>
				</CardHeader>

				<div className='overflow-x-auto'>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead className='min-w-36 pl-6'>Path</TableHead>
								<TableHead className='min-w-48'>Page</TableHead>
								<TableHead className='min-w-36'>Type</TableHead>
								<TableHead className='min-w-44'>Status</TableHead>
								<TableHead className='min-w-48'>Published by</TableHead>
								<TableHead className='min-w-40'>Published</TableHead>
								<TableHead className='min-w-40 pr-6'>Unpublished</TableHead>
							</TableRow>
						</TableHeader>

						<TableBody>
							{pages.length === 0 ? (
								<TableRow>
									<TableCell colSpan={7} className='h-24 text-center text-muted-foreground'>
										No published pages.
									</TableCell>
								</TableRow>
							) : (
								pages.map((page) => (
									<TableRow key={page.publicationId}>
										<TableCell className='pl-6 font-mono text-sm'>{page.path}</TableCell>

										<TableCell className='max-w-64 truncate text-sm' title={page.title}>
											{page.title || "Untitled"}
										</TableCell>

										<TableCell className='text-sm whitespace-nowrap'>
											{page.publicationType === "DIRECT" ? "Direct" : "Inherited"}
											{page.includeDescendants ? (
												<span className='text-muted-foreground'> + subpages</span>
											) : null}
										</TableCell>

										<TableCell>
											{page.live ? (
												<StatusBadge status='active' label='Live' />
											) : (
												<div className='flex items-center gap-2'>
													<StatusBadge status='suspended' label='Not live' />
													<span className='text-xs text-muted-foreground'>
														{page.notLiveReason ? NOT_LIVE_LABELS[page.notLiveReason] : null}
													</span>
												</div>
											)}
										</TableCell>

										<TableCell>
											<p className='text-sm'>{page.publishedBy.username}</p>
											<p className='mt-0.5 font-mono text-[11px] text-muted-foreground'>
												{page.publishedBy.email}
											</p>
										</TableCell>

										<TableCell className='text-xs text-muted-foreground'>
											{formatDateTime(page.publishedAt)}
										</TableCell>

										<TableCell className='pr-6 text-xs text-muted-foreground'>
											{formatDateTime(page.unpublishedAt)}
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</div>
			</Card>
		</div>
	);
}
