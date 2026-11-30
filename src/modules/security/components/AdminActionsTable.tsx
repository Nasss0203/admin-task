import { useMemo, useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";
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

import { useAdminActions } from "../hooks";
import {
	ADMIN_ACTIONS,
	type AdminActionRecord,
	type AdminActionType,
} from "../types";
import { describeAdminChanges } from "../utils/describe-admin-changes";
import { useSecurityLabels } from "../utils/use-security-labels";

const PAGE_SIZE = 20;

const COLUMN_COUNT = 6;

const RANGE_OPTIONS = [7, 30, 90] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

function targetText(action: AdminActionRecord, typeLabel: string) {
	return action.targetLabel ?? action.targetId ?? typeLabel;
}

export function AdminActionsTable() {
	const t = useTranslations("security");
	const tCommon = useTranslations("common");
	const tTrend = useTranslations("trendChart");
	const format = useFormat();
	const errorText = useApiErrorMessage();
	const labels = useSecurityLabels();
	const [page, setPage] = useState(1);
	const [draftSearch, setDraftSearch] = useState("");
	const [search, setSearch] = useState("");
	const [actionType, setActionType] = useState<AdminActionType | "ALL">("ALL");
	const [rangeDays, setRangeDays] = useState<number>(7);

	const range = useMemo(() => {
		const to = new Date();

		return {
			from: new Date(to.getTime() - rangeDays * DAY_MS).toISOString(),
			to: to.toISOString(),
		};
	}, [rangeDays]);

	const query = useAdminActions({
		page,
		limit: PAGE_SIZE,
		...range,
		search: search || undefined,
		action: actionType === "ALL" ? undefined : actionType,
	});

	const hasFilters = search !== "" || actionType !== "ALL" || rangeDays !== 7;

	function handleSearch(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setPage(1);
		setSearch(draftSearch.trim());
	}

	function clearFilters() {
		setDraftSearch("");
		setSearch("");
		setActionType("ALL");
		setRangeDays(7);
		setPage(1);
	}

	const items = query.data?.items ?? [];

	return (
		<Card className='gap-0 overflow-hidden py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex items-start justify-between gap-4'>
					<div>
						<CardTitle>{t("adminActions.title")}</CardTitle>

						<CardDescription>
							{t("adminActions.description")}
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
							placeholder={t("adminActions.searchPlaceholder")}
						/>
					</div>

					<Button type='submit' variant='outline'>
						{tCommon("search")}
					</Button>
				</form>

				<Select
					value={actionType}
					onValueChange={(value) => {
						setActionType(value as AdminActionType | "ALL");
						setPage(1);
					}}
				>
					<SelectTrigger className='w-64' aria-label={t("adminActions.filterByAction")}>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ALL'>{t("adminActions.allActions")}</SelectItem>
						{ADMIN_ACTIONS.map((action) => (
							<SelectItem key={action} value={action}>
								{labels.adminAction(action)}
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

				{hasFilters ? (
					<Button type='button' variant='ghost' onClick={clearFilters}>
						<X className='size-4' />
						{tCommon("clearFilters")}
					</Button>
				) : null}

				{query.data ? (
					<span className='text-sm text-muted-foreground lg:ml-auto'>
						{t("adminActions.count", { count: query.data.total })}
					</span>
				) : null}
			</div>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-40 pl-6'>{t("columns.time")}</TableHead>
							<TableHead className='min-w-48'>{t("columns.admin")}</TableHead>
							<TableHead className='min-w-48'>{t("columns.action")}</TableHead>
							<TableHead className='min-w-48'>{t("columns.target")}</TableHead>
							<TableHead className='min-w-64'>{t("columns.changes")}</TableHead>
							<TableHead className='min-w-32 pr-6'>{t("columns.ipAddress")}</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						{query.isPending ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-muted-foreground'>
									{t("adminActions.loading")}
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-rose-600'>
									{errorText(query.error, t("adminActions.loadError"))}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-muted-foreground'>
									{t("adminActions.empty")}
								</TableCell>
							</TableRow>
						) : (
							items.map((action) => (
								<TableRow key={action.id}>
									<TableCell className='pl-6 text-xs text-muted-foreground'>
										{format.dateTime(action.createdAt)}
									</TableCell>

									<TableCell>
										{action.actor ? (
											<>
												<p className='text-sm'>{action.actor.username}</p>
												<p className='mt-0.5 font-mono text-[11px] text-muted-foreground'>
													{action.actor.email}
												</p>
											</>
										) : (
											<p className='text-sm text-muted-foreground'>{t("deletedUser")}</p>
										)}
									</TableCell>

									<TableCell className='text-sm'>{labels.adminAction(action.action)}</TableCell>

									<TableCell>
										<p className='max-w-56 truncate text-sm' title={targetText(action, labels.targetType(action.targetType))}>
											{targetText(action, labels.targetType(action.targetType))}
										</p>
										<p className='mt-0.5 text-[11px] text-muted-foreground'>
											{labels.targetType(action.targetType)}
										</p>
									</TableCell>

									<TableCell>
										<ul className='space-y-0.5 font-mono text-[11px] text-muted-foreground'>
											{describeAdminChanges(action.changes).map((line) => (
												<li key={line} className='max-w-80 truncate' title={line}>
													{line}
												</li>
											))}
										</ul>
									</TableCell>

									<TableCell className='pr-6 font-mono text-xs' title={action.userAgent ?? undefined}>
										{action.ipAddress ?? (
											<span className='text-muted-foreground'>{t("unknown")}</span>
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
