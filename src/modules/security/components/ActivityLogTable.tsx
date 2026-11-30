import { useMemo, useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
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
import { TablePagination } from "@/shared/components/TablePagination";

import { useAdminActivities } from "../hooks";
import {
	ACTIVITY_ENTITY_TYPES,
	type AdminActivity,
	type AdminActivityEntityType,
} from "../types";
import { humanize } from "../utils/security-codes";
import { useSecurityLabels } from "../utils/use-security-labels";

const PAGE_SIZE = 20;

const COLUMN_COUNT = 5;

const RANGE_OPTIONS = [7, 30, 90] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

function targetLabel(activity: AdminActivity, untitled: string) {
	if (activity.page) {
		return activity.page.title || untitled;
	}

	return null;
}

export function ActivityLogTable() {
	const t = useTranslations("security");
	const tCommon = useTranslations("common");
	const tTrend = useTranslations("trendChart");
	const format = useFormat();
	const errorText = useApiErrorMessage();
	const labels = useSecurityLabels();
	const [searchParams, setSearchParams] = useSearchParams();
	const workspaceId = searchParams.get("workspaceId") ?? undefined;

	const [page, setPage] = useState(1);
	const [draftSearch, setDraftSearch] = useState("");
	const [search, setSearch] = useState("");
	const [entityType, setEntityType] = useState<AdminActivityEntityType | "ALL">(
		"ALL",
	);
	const [rangeDays, setRangeDays] = useState<number>(7);

	const range = useMemo(() => {
		const to = new Date();

		return {
			from: new Date(to.getTime() - rangeDays * DAY_MS).toISOString(),
			to: to.toISOString(),
		};
	}, [rangeDays]);

	const query = useAdminActivities({
		page,
		limit: PAGE_SIZE,
		...range,
		workspaceId,
		search: search || undefined,
		entityType: entityType === "ALL" ? undefined : entityType,
	});

	const hasFilters = search !== "" || entityType !== "ALL" || rangeDays !== 7;

	function handleSearch(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setPage(1);
		setSearch(draftSearch.trim());
	}

	function clearFilters() {
		setDraftSearch("");
		setSearch("");
		setEntityType("ALL");
		setRangeDays(7);
		setPage(1);
	}

	function clearWorkspace() {
		setSearchParams((params) => {
			params.delete("workspaceId");
			return params;
		});
		setPage(1);
	}

	const items = query.data?.items ?? [];
	const workspaceName = items[0]?.workspace.name;

	return (
		<Card className='gap-0 overflow-hidden py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex items-start justify-between gap-4'>
					<div>
						<CardTitle>{t("activity.title")}</CardTitle>

						<CardDescription>
							{t("activity.description")}
						</CardDescription>
					</div>

					{query.isFetching ? (
						<span className='text-xs text-muted-foreground'>{tCommon("updating")}</span>
					) : null}
				</div>
			</CardHeader>

			<div className='flex flex-col gap-3 border-b p-4 lg:flex-row lg:flex-wrap lg:items-center'>
				<form onSubmit={handleSearch} className='flex max-w-md min-w-64 gap-2 lg:min-w-80'>
					<div className='relative flex-1'>
						<Search className='absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />

						<Input
							value={draftSearch}
							onChange={(event) => setDraftSearch(event.target.value)}
							maxLength={100}
							className='pl-9'
							placeholder={t("activity.searchPlaceholder")}
						/>
					</div>

					<Button type='submit' variant='outline'>
						{tCommon("search")}
					</Button>
				</form>

				<Select
					value={entityType}
					onValueChange={(value) => {
						setEntityType(value as AdminActivityEntityType | "ALL");
						setPage(1);
					}}
				>
					<SelectTrigger className='w-44' aria-label={t("activity.filterByObject")}>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ALL'>{t("activity.allObjects")}</SelectItem>
						{ACTIVITY_ENTITY_TYPES.map((type) => (
							<SelectItem key={type} value={type}>
								{labels.entityType(type)}
							</SelectItem>
						))}
					</SelectContent>
				</Select>

				<Select
					value={String(rangeDays)}
					onValueChange={(value) => {
						setRangeDays(Number(value));
						setPage(1);
					}}
				>
					<SelectTrigger className='w-40' aria-label={t("dateRange")}>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						{RANGE_OPTIONS.map((days) => (
							<SelectItem key={days} value={String(days)}>
								{tTrend("lastDays", { days })}
							</SelectItem>
						))}
					</SelectContent>
				</Select>

				{workspaceId ? (
					<Button type='button' variant='secondary' size='sm' onClick={clearWorkspace}>
						{t("activity.workspaceFilter", {
							name: workspaceName ?? t("activity.selectedWorkspace"),
						})}
						<X className='size-4' />
					</Button>
				) : null}

				{hasFilters ? (
					<Button type='button' variant='ghost' onClick={clearFilters}>
						<X className='size-4' />
						{tCommon("clearFilters")}
					</Button>
				) : null}

				{query.data ? (
					<span className='text-sm text-muted-foreground lg:ml-auto'>
						{t("activity.count", { count: query.data.total })}
					</span>
				) : null}
			</div>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-40 pl-6'>{t("columns.time")}</TableHead>
							<TableHead className='min-w-48'>{t("columns.user")}</TableHead>
							<TableHead className='min-w-48'>{t("columns.action")}</TableHead>
							<TableHead className='min-w-48'>{t("columns.page")}</TableHead>
							<TableHead className='min-w-40 pr-6'>{t("columns.workspace")}</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						{query.isPending ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-muted-foreground'>
									{t("activity.loading")}
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-rose-600'>
									{errorText(query.error, t("activity.loadError"))}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-muted-foreground'>
									{t("activity.empty")}
								</TableCell>
							</TableRow>
						) : (
							items.map((activity) => (
								<TableRow key={activity.id}>
									<TableCell className='pl-6 text-xs text-muted-foreground'>
										{format.dateTime(activity.createdAt)}
									</TableCell>

									<TableCell>
										{activity.actor ? (
											<>
												<p className='text-sm'>{activity.actor.username}</p>
												<p className='mt-0.5 font-mono text-[11px] text-muted-foreground'>
													{activity.actor.email}
												</p>
											</>
										) : (
											<p className='text-sm text-muted-foreground'>{t("system")}</p>
										)}
									</TableCell>

									<TableCell>
										<p className='text-sm'>{humanize(activity.action)}</p>
										{activity.field ? (
											<p className='mt-0.5 font-mono text-[11px] text-muted-foreground'>
												{activity.field}
											</p>
										) : null}
									</TableCell>

									<TableCell className='max-w-64 truncate text-sm' title={targetLabel(activity, t("activity.untitled")) ?? undefined}>
										{targetLabel(activity, t("activity.untitled")) ?? (
											<span className='text-muted-foreground'>—</span>
										)}
									</TableCell>

									<TableCell className='pr-6 text-sm'>
										<Link
											to={`/workspaces/${activity.workspace.id}`}
											className='text-primary hover:underline'
										>
											{activity.workspace.name ?? t("activity.deletedWorkspace")}
										</Link>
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
