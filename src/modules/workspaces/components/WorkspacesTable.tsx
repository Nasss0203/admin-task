import { useState, type FormEvent } from "react";
import { MoreHorizontal, Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslations } from "use-intl";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

import { useAdminWorkspaces } from "../hooks";
import type { AdminWorkspaceStatusFilter } from "../types";

const PAGE_SIZE = 10;

const COLUMN_COUNT = 5;

export function WorkspacesTable() {
	const navigate = useNavigate();
	const t = useTranslations("workspaces.table");
	const tCommon = useTranslations("common");
	const format = useFormat();
	const errorText = useApiErrorMessage();
	const [page, setPage] = useState(1);
	const [draftSearch, setDraftSearch] = useState("");
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState<AdminWorkspaceStatusFilter>("ACTIVE");

	const query = useAdminWorkspaces({
		page,
		limit: PAGE_SIZE,
		search: search || undefined,
		status,
	});

	const hasFilters = search !== "" || status !== "ACTIVE";

	function handleSearch(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setPage(1);
		setSearch(draftSearch.trim());
	}

	function clearFilters() {
		setDraftSearch("");
		setSearch("");
		setStatus("ACTIVE");
		setPage(1);
	}

	const items = query.data?.items ?? [];

	return (
		<Card className='gap-0 overflow-hidden py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex items-start justify-between gap-4'>
					<div>
						<CardTitle>{t("title")}</CardTitle>

						<CardDescription>
							{t("description")}
						</CardDescription>
					</div>

					{query.isFetching ? (
						<span className='text-xs text-muted-foreground'>
							{tCommon("updating")}
						</span>
					) : null}
				</div>
			</CardHeader>

			<div className='flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center'>
				<form
					onSubmit={handleSearch}
					className='flex max-w-md min-w-64 gap-2 lg:min-w-80'
				>
					<div className='relative flex-1'>
						<Search className='absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />

						<Input
							value={draftSearch}
							onChange={(event) =>
								setDraftSearch(event.target.value)
							}
							maxLength={100}
							className='pl-9'
							placeholder={t("searchPlaceholder")}
						/>
					</div>

					<Button type='submit' variant='outline'>
						{tCommon("search")}
					</Button>
				</form>

				<Select
					value={status}
					onValueChange={(value) => {
						setStatus(value as AdminWorkspaceStatusFilter);
						setPage(1);
					}}
				>
					<SelectTrigger className='w-40' aria-label={tCommon("filterByStatus")}>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ACTIVE'>{t("statusActive")}</SelectItem>
						<SelectItem value='TRASHED'>{t("statusTrashed")}</SelectItem>
						<SelectItem value='ALL'>{t("statusAll")}</SelectItem>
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
						{t("count", { count: query.data.total })}
					</span>
				) : null}
			</div>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-64 pl-6'>{t("workspace")}</TableHead>
							<TableHead className='min-w-56'>{t("owner")}</TableHead>
							<TableHead>{t("members")}</TableHead>
							<TableHead className='min-w-40'>{t("created")}</TableHead>
							<TableHead className='pr-6' />
						</TableRow>
					</TableHeader>

					<TableBody>
						{query.isPending ? (
							<TableRow>
								<TableCell
									colSpan={COLUMN_COUNT}
									className='h-32 text-center text-muted-foreground'
								>
									{t("loading")}
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell
									colSpan={COLUMN_COUNT}
									className='h-32 text-center text-rose-600'
								>
									{errorText(query.error, t("loadError"))}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell
									colSpan={COLUMN_COUNT}
									className='h-32 text-center text-muted-foreground'
								>
									{t("empty")}
								</TableCell>
							</TableRow>
						) : (
							items.map((workspace) => (
								<TableRow
									key={workspace.id}
									className='cursor-pointer'
									onClick={() => navigate(`/workspaces/${workspace.id}`)}
								>
									<TableCell className='pl-6'>
										<div className='flex items-center gap-3'>
											<Avatar className='size-8 rounded-lg'>
												<AvatarFallback className='rounded-lg bg-primary/10 text-xs font-semibold text-primary'>
													{workspace.name.slice(0, 2).toUpperCase()}
												</AvatarFallback>
											</Avatar>

											<div className='min-w-0'>
												<div className='flex items-center gap-2'>
													<p className='font-medium'>
														{workspace.name}
													</p>
													{workspace.deletedAt ? (
														<StatusBadge status='warning' label={t("inTrash")} />
													) : null}
												</div>
												<p className='mt-0.5 font-mono text-[11px] text-muted-foreground'>
													{workspace.slug}
												</p>
											</div>
										</div>
									</TableCell>

									<TableCell>
										{workspace.owner ? (
											<>
												<p className='text-sm'>
													{workspace.owner.username}
												</p>
												<p className='mt-0.5 font-mono text-[11px] text-muted-foreground'>
													{workspace.owner.email}
												</p>
											</>
										) : (
											<span className='text-muted-foreground'>
												—
											</span>
										)}
									</TableCell>

									<TableCell>
										{format.number(workspace.memberCount)}
									</TableCell>

									<TableCell className='text-xs text-muted-foreground'>
										{format.dateTime(workspace.createdAt)}
									</TableCell>

									<TableCell
										className='pr-6 text-right'
										onClick={(event) => event.stopPropagation()}
									>
										<DropdownMenu>
											<DropdownMenuTrigger asChild>
												<Button
													type='button'
													variant='ghost'
													size='icon-sm'
													aria-label={tCommon("actionsFor", { name: workspace.name })}
												>
													<MoreHorizontal className='size-4' />
												</Button>
											</DropdownMenuTrigger>

											<DropdownMenuContent align='end'>
												<DropdownMenuItem
													onSelect={() =>
														navigate(`/workspaces/${workspace.id}`)
													}
												>
													{t("view")}
												</DropdownMenuItem>
											</DropdownMenuContent>
										</DropdownMenu>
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
