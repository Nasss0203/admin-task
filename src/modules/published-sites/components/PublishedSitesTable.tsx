import { useState, type FormEvent } from "react";
import { ExternalLink, Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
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
import { StatusBadge } from "@/shared/components/StatusBadge";
import { TablePagination } from "@/shared/components/TablePagination";

import { useAdminPublishedSites } from "../hooks";
import type { AdminPublishedSiteStatusFilter } from "../types";

const PAGE_SIZE = 10;

const COLUMN_COUNT = 8;

export function PublishedSitesTable() {
	const t = useTranslations("publishedSites");
	const tCommon = useTranslations("common");
	const format = useFormat();
	const errorText = useApiErrorMessage();
	const navigate = useNavigate();
	const [page, setPage] = useState(1);
	const [draftSearch, setDraftSearch] = useState("");
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState<AdminPublishedSiteStatusFilter>("ALL");

	const query = useAdminPublishedSites({
		page,
		limit: PAGE_SIZE,
		search: search || undefined,
		status,
	});

	const hasFilters = search !== "" || status !== "ALL";

	function handleSearch(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setPage(1);
		setSearch(draftSearch.trim());
	}

	function clearFilters() {
		setDraftSearch("");
		setSearch("");
		setStatus("ALL");
		setPage(1);
	}

	const items = query.data?.items ?? [];

	return (
		<Card className='gap-0 overflow-hidden py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex items-start justify-between gap-4'>
					<div>
						<CardTitle>{t("table.title")}</CardTitle>

						<CardDescription>
							{t("table.description")}
						</CardDescription>
					</div>

					{query.isFetching ? (
						<span className='text-xs text-muted-foreground'>{tCommon("updating")}</span>
					) : null}
				</div>
			</CardHeader>

			<div className='flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center'>
				<form onSubmit={handleSearch} className='flex max-w-md min-w-64 gap-2 lg:min-w-80'>
					<div className='relative flex-1'>
						<Search className='absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />

						<Input
							value={draftSearch}
							onChange={(event) => setDraftSearch(event.target.value)}
							maxLength={100}
							className='pl-9'
							placeholder={t("table.searchPlaceholder")}
						/>
					</div>

					<Button type='submit' variant='outline'>
						{tCommon("search")}
					</Button>
				</form>

				<Select
					value={status}
					onValueChange={(value) => {
						setStatus(value as AdminPublishedSiteStatusFilter);
						setPage(1);
					}}
				>
					<SelectTrigger className='w-40' aria-label={tCommon("filterByStatus")}>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ALL'>{t("table.allStatuses")}</SelectItem>
						<SelectItem value='ACTIVE'>{t("status.active")}</SelectItem>
						<SelectItem value='DISABLED'>{t("status.disabled")}</SelectItem>
						<SelectItem value='MODERATED'>{t("status.removed")}</SelectItem>
					</SelectContent>
				</Select>

				{hasFilters ? (
					<Button type='button' variant='ghost' onClick={clearFilters}>
						<X className='size-4' />
						{tCommon("clearFilters")}
					</Button>
				) : null}

				{query.data ? (
					<span className='text-sm text-muted-foreground lg:ml-auto'>
						{t("table.count", { count: query.data.total })}
					</span>
				) : null}
			</div>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-64 pl-6'>{t("table.site")}</TableHead>
							<TableHead className='min-w-36'>{t("table.workspace")}</TableHead>
							<TableHead className='min-w-48'>{t("table.creator")}</TableHead>
							<TableHead className='text-right'>{t("table.publicPages")}</TableHead>
							<TableHead className='whitespace-nowrap'>{t("table.allowUpdates")}</TableHead>
							<TableHead className='min-w-40'>{t("table.lastPublished")}</TableHead>
							<TableHead className='min-w-40'>{t("table.created")}</TableHead>
							<TableHead className='pr-6'>{t("table.status")}</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						{query.isPending ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-muted-foreground'>
									{t("table.loading")}
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-rose-600'>
									{errorText(query.error, t("table.loadError"))}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-muted-foreground'>
									{t("table.empty")}
								</TableCell>
							</TableRow>
						) : (
							items.map((site) => (
								<TableRow
									key={site.id}
									className='cursor-pointer'
									onClick={() => navigate(`/published-sites/${site.id}`)}
								>
									<TableCell className='pl-6'>
										<div className='flex items-center gap-1.5'>
											<p className='font-mono text-sm'>{site.subdomain}</p>
											{site.url ? (
												<a
													href={site.url}
													target='_blank'
													rel='noopener noreferrer'
													aria-label={t("table.open", { name: site.subdomain })}
													onClick={(event) => event.stopPropagation()}
													className='text-muted-foreground hover:text-foreground'
												>
													<ExternalLink className='size-3.5' />
												</a>
											) : null}
										</div>
										<p className='mt-0.5 max-w-64 truncate text-xs text-muted-foreground' title={site.rootPage.title}>
											{site.rootPage.title || t("table.untitled")}
										</p>
									</TableCell>

									<TableCell className='text-sm'>{site.workspace.name}</TableCell>

									<TableCell>
										<p className='text-sm'>{site.creator.username}</p>
										<p className='mt-0.5 font-mono text-[11px] text-muted-foreground'>
											{site.creator.email}
										</p>
									</TableCell>

									<TableCell className='text-right text-sm'>
										{format.number(site.publicPages)}
									</TableCell>

									<TableCell className='text-sm'>
										{site.allowUpdates ? t("table.on") : t("table.off")}
									</TableCell>

									<TableCell className='text-xs text-muted-foreground'>
										{format.dateTime(site.lastPublishedAt)}
									</TableCell>

									<TableCell className='text-xs text-muted-foreground'>
										{format.dateTime(site.createdAt)}
									</TableCell>

									<TableCell className='pr-6'>
										{site.moderation ? (
											<StatusBadge status='failed' label={t("status.removed")} />
										) : site.disabledAt ? (
											<StatusBadge status='suspended' label={t("status.disabled")} />
										) : (
											<StatusBadge status='active' label={t("status.active")} />
										)}
									</TableCell>
								</TableRow>
							))
						)}
					</TableBody>
				</Table>
			</div>

			<TablePagination
				page={query.data?.page ?? page}
				limit={query.data?.limit ?? PAGE_SIZE}
				total={query.data?.total ?? 0}
				totalPages={query.data?.totalPages ?? 0}
				isFetching={query.isFetching}
				onPageChange={setPage}
			/>
		</Card>
	);
}
