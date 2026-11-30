import { ArrowLeft, ExternalLink } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useTranslations } from "use-intl";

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
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";
import { codeLabel } from "@/i18n/code-label";
import { useAdminAccess } from "@/modules/auth/hooks";
import { ApiError } from "@/shared/api";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { SiteModerationPanel } from "../components/SiteModerationPanel";
import { useAdminPublishedSite } from "../hooks";
import type { AdminPublishedPageNotLiveReason } from "../types";

const NOT_LIVE_REASONS = [
	"SITE_DISABLED",
	"UNPUBLISHED",
	"PAGE_IN_TRASH",
	"NOT_REACHABLE",
] as const satisfies readonly AdminPublishedPageNotLiveReason[];

function BackLink() {
	const t = useTranslations("publishedSites.detail");

	return (
		<Button asChild variant='ghost' size='sm' className='-ml-2'>
			<Link to='/published-sites'>
				<ArrowLeft className='size-4' />
				{t("back")}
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
	const t = useTranslations("publishedSites");
	const format = useFormat();
	const errorText = useApiErrorMessage();
	const { siteId = "" } = useParams();
	const query = useAdminPublishedSite(siteId);
	const { data: access } = useAdminAccess();
	const canModerate =
		access?.permissions.includes(ADMIN_PERMISSIONS.SITES_MODERATE) ?? false;

	if (query.isPending) {
		return (
			<div className='space-y-4'>
				<BackLink />
				<p className='text-sm text-muted-foreground'>{t("detail.loading")}</p>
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
					title={notFound ? t("detail.notFound") : t("detail.loadError")}
					description={
						notFound
							? t("detail.wrongLink")
							: errorText(query.error, t("detail.retryHint"))
					}
				/>
			</div>
		);
	}

	const { site, pages } = query.data;
	const livePages = pages.filter((page) => page.live).length;

	const details = [
		{
			label: t("detail.workspace"),
			value: (
				<Link to={`/workspaces/${site.workspace.id}`} className='text-primary hover:underline'>
					{site.workspace.name}
				</Link>
			),
		},
		{ label: t("detail.createdBy"), value: `${site.creator.username} · ${site.creator.email}` },
		{
			label: t("detail.allowUpdates"),
			value: site.allowUpdates ? t("table.on") : t("table.off"),
		},
		{ label: t("detail.created"), value: format.dateTime(site.createdAt) },
		{ label: t("detail.disabledAt"), value: format.dateTime(site.disabledAt) },
		{ label: t("detail.livePages"), value: `${livePages} / ${pages.length}` },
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
										aria-label={t("table.open", { name: site.subdomain })}
										className='text-muted-foreground hover:text-foreground'
									>
										<ExternalLink className='size-4' />
									</a>
								) : null}
							</div>
							<p className='mt-1 text-sm text-muted-foreground'>
								{site.rootPage.title || t("table.untitled")}
							</p>
						</div>

						{site.moderation ? (
							<StatusBadge status='failed' label={t("status.removed")} />
						) : site.disabledAt ? (
							<StatusBadge status='suspended' label={t("status.disabled")} />
						) : (
							<StatusBadge status='active' label={t("status.active")} />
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
					<CardTitle>{t("detail.pagesTitle")}</CardTitle>
					<CardDescription>
						{t("detail.pagesDescription")}
					</CardDescription>
				</CardHeader>

				<div className='overflow-x-auto'>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead className='min-w-36 pl-6'>{t("detail.path")}</TableHead>
								<TableHead className='min-w-48'>{t("detail.page")}</TableHead>
								<TableHead className='min-w-36'>{t("detail.type")}</TableHead>
								<TableHead className='min-w-44'>{t("detail.status")}</TableHead>
								<TableHead className='min-w-48'>{t("detail.publishedBy")}</TableHead>
								<TableHead className='min-w-40'>{t("detail.published")}</TableHead>
								<TableHead className='min-w-40 pr-6'>{t("detail.unpublished")}</TableHead>
							</TableRow>
						</TableHeader>

						<TableBody>
							{pages.length === 0 ? (
								<TableRow>
									<TableCell colSpan={7} className='h-24 text-center text-muted-foreground'>
										{t("detail.empty")}
									</TableCell>
								</TableRow>
							) : (
								pages.map((page) => (
									<TableRow key={page.publicationId}>
										<TableCell className='pl-6 font-mono text-sm'>{page.path}</TableCell>

										<TableCell className='max-w-64 truncate text-sm' title={page.title}>
											{page.title || t("table.untitled")}
										</TableCell>

										<TableCell className='text-sm whitespace-nowrap'>
											{page.publicationType === "DIRECT"
												? t("detail.direct")
												: t("detail.inherited")}
											{page.includeDescendants ? (
												<span className='text-muted-foreground'>{t("detail.withSubpages")}</span>
											) : null}
										</TableCell>

										<TableCell>
											{page.live ? (
												<StatusBadge status='active' label={t("detail.live")} />
											) : (
												<div className='flex items-center gap-2'>
													<StatusBadge status='suspended' label={t("detail.notLive")} />
													<span className='text-xs text-muted-foreground'>
														{page.notLiveReason
															? codeLabel(
																	NOT_LIVE_REASONS,
																	page.notLiveReason,
																	(code) => t(`detail.notLiveReasons.${code}`),
																	"",
																)
															: null}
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
											{format.dateTime(page.publishedAt)}
										</TableCell>

										<TableCell className='pr-6 text-xs text-muted-foreground'>
											{format.dateTime(page.unpublishedAt)}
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
