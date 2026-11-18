import { useMemo, useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";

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
import { formatDateTime } from "@/modules/billing/utils/billing-formatters";
import { TablePagination } from "@/shared/components/TablePagination";

import { useAdminActivities } from "../hooks";
import {
	ACTIVITY_ENTITY_TYPES,
	type AdminActivity,
	type AdminActivityEntityType,
} from "../types";

const PAGE_SIZE = 20;

const COLUMN_COUNT = 5;

const RANGE_OPTIONS = [7, 30, 90] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

function humanize(value: string) {
	const words = value.toLowerCase().split("_").join(" ");

	return words.charAt(0).toUpperCase() + words.slice(1);
}

function targetLabel(activity: AdminActivity) {
	if (activity.page) {
		return activity.page.title || "Untitled";
	}

	return null;
}

export function ActivityLogTable() {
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
						<CardTitle>Activity log</CardTitle>

						<CardDescription>
							What users did in their workspaces: pages, databases, comments,
							files, members and teamspaces.
						</CardDescription>
					</div>

					{query.isFetching ? (
						<span className='text-xs text-muted-foreground'>Updating…</span>
					) : null}
				</div>
			</CardHeader>

			<div className='flex flex-col gap-3 border-b p-4 lg:flex-row lg:flex-wrap lg:items-center'>
				<form onSubmit={handleSearch} className='flex max-w-md min-w-64 gap-2'>
					<div className='relative flex-1'>
						<Search className='absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />

						<Input
							value={draftSearch}
							onChange={(event) => setDraftSearch(event.target.value)}
							maxLength={100}
							className='pl-9'
							placeholder='Search user email, username or workspace...'
						/>
					</div>

					<Button type='submit' variant='outline'>
						Search
					</Button>
				</form>

				<Select
					value={entityType}
					onValueChange={(value) => {
						setEntityType(value as AdminActivityEntityType | "ALL");
						setPage(1);
					}}
				>
					<SelectTrigger className='w-44' aria-label='Filter by object'>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ALL'>All objects</SelectItem>
						{ACTIVITY_ENTITY_TYPES.map((type) => (
							<SelectItem key={type} value={type}>
								{humanize(type)}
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
					<SelectTrigger className='w-40' aria-label='Date range'>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						{RANGE_OPTIONS.map((days) => (
							<SelectItem key={days} value={String(days)}>
								Last {days} days
							</SelectItem>
						))}
					</SelectContent>
				</Select>

				{workspaceId ? (
					<Button type='button' variant='secondary' size='sm' onClick={clearWorkspace}>
						Workspace: {workspaceName ?? "selected"}
						<X className='size-4' />
					</Button>
				) : null}

				{hasFilters ? (
					<Button type='button' variant='ghost' onClick={clearFilters}>
						<X className='size-4' />
						Clear filters
					</Button>
				) : null}

				{query.data ? (
					<span className='text-sm text-muted-foreground lg:ml-auto'>
						{query.data.total} {query.data.total === 1 ? "activity" : "activities"}
					</span>
				) : null}
			</div>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-40 pl-6'>Time</TableHead>
							<TableHead className='min-w-48'>User</TableHead>
							<TableHead className='min-w-48'>Action</TableHead>
							<TableHead className='min-w-48'>Page</TableHead>
							<TableHead className='min-w-40 pr-6'>Workspace</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						{query.isPending ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-muted-foreground'>
									Loading activity…
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-rose-600'>
									{query.error instanceof Error
										? query.error.message
										: "Unable to load activity"}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-muted-foreground'>
									No activity in this period.
								</TableCell>
							</TableRow>
						) : (
							items.map((activity) => (
								<TableRow key={activity.id}>
									<TableCell className='pl-6 text-xs text-muted-foreground'>
										{formatDateTime(activity.createdAt)}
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
											<p className='text-sm text-muted-foreground'>System</p>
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

									<TableCell className='max-w-64 truncate text-sm' title={targetLabel(activity) ?? undefined}>
										{targetLabel(activity) ?? (
											<span className='text-muted-foreground'>—</span>
										)}
									</TableCell>

									<TableCell className='pr-6 text-sm'>
										<Link
											to={`/workspaces/${activity.workspace.id}`}
											className='text-primary hover:underline'
										>
											{activity.workspace.name ?? "Deleted workspace"}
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
