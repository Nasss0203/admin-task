import { useState, type FormEvent } from "react";
import { MoreHorizontal, Search, X } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
	DropdownMenuSeparator,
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
import { useAdminAccess } from "@/modules/auth/hooks";
import { formatDateTime } from "@/modules/billing/utils/billing-formatters";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { TablePagination } from "@/shared/components/TablePagination";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { useAdminUsers } from "../hooks";
import type { AdminUserSummary, SystemRole } from "../types";
import { ROLE_LABELS } from "../utils/user-labels";
import { UserDetailDialog } from "./UserDetailDialog";
import { UserRoleDialog } from "./UserRoleDialog";
import { UserStatusDialog } from "./UserStatusDialog";

const PAGE_SIZE = 10;

const COLUMN_COUNT = 5;

type StatusFilter = "ALL" | "ACTIVE" | "LOCKED";

const STATUS_FILTER_VALUES: Record<StatusFilter, boolean | undefined> = {
	ALL: undefined,
	ACTIVE: true,
	LOCKED: false,
};

export function UsersTable() {
	const [page, setPage] = useState(1);
	const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
	const [statusTarget, setStatusTarget] = useState<AdminUserSummary | null>(
		null,
	);
	const [roleTarget, setRoleTarget] = useState<AdminUserSummary | null>(null);

	const { data: access } = useAdminAccess();
	const permissions = access?.permissions ?? [];
	const canUpdateStatus = permissions.includes(
		ADMIN_PERMISSIONS.USERS_STATUS_UPDATE,
	);
	const canUpdateRole = permissions.includes(
		ADMIN_PERMISSIONS.USERS_ROLE_UPDATE,
	);
	const [draftSearch, setDraftSearch] = useState("");
	const [search, setSearch] = useState("");
	const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
	const [roleFilter, setRoleFilter] = useState<SystemRole | "ALL">("ALL");

	const query = useAdminUsers({
		page,
		limit: PAGE_SIZE,
		search: search || undefined,
		isActive: STATUS_FILTER_VALUES[statusFilter],
		systemRole: roleFilter === "ALL" ? undefined : roleFilter,
	});

	function handleSearch(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setPage(1);
		setSearch(draftSearch.trim());
	}

	const hasFilters =
		search !== "" || statusFilter !== "ALL" || roleFilter !== "ALL";

	function clearFilters() {
		setDraftSearch("");
		setSearch("");
		setStatusFilter("ALL");
		setRoleFilter("ALL");
		setPage(1);
	}

	const items = query.data?.items ?? [];

	return (
		<Card className='gap-0 overflow-hidden py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex items-start justify-between gap-4'>
					<div>
						<CardTitle>All users</CardTitle>

						<CardDescription>
							Accounts, system roles and status.
						</CardDescription>
					</div>

					{query.isFetching ? (
						<span className='text-xs text-muted-foreground'>
							Updating…
						</span>
					) : null}
				</div>
			</CardHeader>

			<div className='flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center'>
				<form
					onSubmit={handleSearch}
					className='flex max-w-md min-w-64 gap-2'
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
							placeholder='Search email or username...'
						/>
					</div>

					<Button type='submit' variant='outline'>
						Search
					</Button>
				</form>

				<div className='flex flex-wrap gap-2'>
					<Select
						value={statusFilter}
						onValueChange={(value) => {
							setStatusFilter(value as StatusFilter);
							setPage(1);
						}}
					>
						<SelectTrigger className='w-40' aria-label='Filter by status'>
							<SelectValue />
						</SelectTrigger>

						<SelectContent>
							<SelectItem value='ALL'>All statuses</SelectItem>
							<SelectItem value='ACTIVE'>Active</SelectItem>
							<SelectItem value='LOCKED'>Locked</SelectItem>
						</SelectContent>
					</Select>

					<Select
						value={roleFilter}
						onValueChange={(value) => {
							setRoleFilter(value as SystemRole | "ALL");
							setPage(1);
						}}
					>
						<SelectTrigger className='w-40' aria-label='Filter by role'>
							<SelectValue />
						</SelectTrigger>

						<SelectContent>
							<SelectItem value='ALL'>All roles</SelectItem>
							{(Object.keys(ROLE_LABELS) as SystemRole[]).map((role) => (
								<SelectItem key={role} value={role}>
									{ROLE_LABELS[role]}
								</SelectItem>
							))}
						</SelectContent>
					</Select>

					{hasFilters ? (
						<Button type='button' variant='ghost' onClick={clearFilters}>
							<X className='size-4' />
							Clear filters
						</Button>
					) : null}
				</div>

				{query.data ? (
					<span className='text-sm text-muted-foreground lg:ml-auto'>
						{query.data.total} {query.data.total === 1 ? "user" : "users"}
					</span>
				) : null}
			</div>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-64 pl-6'>User</TableHead>
							<TableHead>Role</TableHead>
							<TableHead>Status</TableHead>
							<TableHead className='min-w-40'>Joined</TableHead>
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
									Loading users…
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell
									colSpan={COLUMN_COUNT}
									className='h-32 text-center text-rose-600'
								>
									{query.error instanceof Error
										? query.error.message
										: "Unable to load users"}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell
									colSpan={COLUMN_COUNT}
									className='h-32 text-center text-muted-foreground'
								>
									No users found.
								</TableCell>
							</TableRow>
						) : (
							items.map((user) => (
								<TableRow key={user.id}>
									<TableCell className='pl-6'>
										<div className='flex items-center gap-3'>
											<Avatar className='size-8'>
												<AvatarFallback className='bg-primary/10 text-xs font-semibold text-primary'>
													{user.username.slice(0, 2).toUpperCase()}
												</AvatarFallback>
											</Avatar>

											<div className='min-w-0'>
												<p className='font-medium'>
													{user.username}
												</p>
												<p className='mt-0.5 flex items-center gap-2 font-mono text-[11px] text-muted-foreground'>
													{user.email}
													{user.isEmailVerified ? null : (
														<Badge
															variant='outline'
															className='font-sans font-normal text-amber-700'
														>
															Unverified
														</Badge>
													)}
												</p>
											</div>
										</div>
									</TableCell>

									<TableCell>
										<Badge
											variant='secondary'
											className='font-normal'
										>
											{ROLE_LABELS[user.systemRole]}
										</Badge>
									</TableCell>

									<TableCell>
										<StatusBadge
											status={
												user.isActive
													? "active"
													: "suspended"
											}
											label={
												user.isActive
													? "Active"
													: "Locked"
											}
										/>
									</TableCell>

									<TableCell className='text-xs text-muted-foreground'>
										{formatDateTime(user.createdAt)}
									</TableCell>

									<TableCell className='pr-6 text-right'>
										<DropdownMenu>
											<DropdownMenuTrigger asChild>
												<Button
													type='button'
													variant='ghost'
													size='icon-sm'
													aria-label={`Actions for ${user.username}`}
												>
													<MoreHorizontal className='size-4' />
												</Button>
											</DropdownMenuTrigger>

											<DropdownMenuContent align='end'>
												<DropdownMenuItem
													onSelect={() =>
														setSelectedUserId(user.id)
													}
												>
													View details
												</DropdownMenuItem>

												{user.id !== access?.userId &&
												(canUpdateStatus || canUpdateRole) ? (
													<>
														<DropdownMenuSeparator />

														{canUpdateRole ? (
															<DropdownMenuItem
																onSelect={() =>
																	setRoleTarget(user)
																}
															>
																Change role
															</DropdownMenuItem>
														) : null}

														{canUpdateStatus ? (
															<DropdownMenuItem
																variant={
																	user.isActive
																		? "destructive"
																		: "default"
																}
																onSelect={() =>
																	setStatusTarget(user)
																}
															>
																{user.isActive
																	? "Lock account"
																	: "Unlock account"}
															</DropdownMenuItem>
														) : null}
													</>
												) : null}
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

			<UserDetailDialog
				userId={selectedUserId}
				onOpenChange={(open) => {
					if (!open) setSelectedUserId(null);
				}}
			/>

			<UserStatusDialog
				user={statusTarget}
				onOpenChange={(open) => {
					if (!open) setStatusTarget(null);
				}}
			/>

			<UserRoleDialog
				user={roleTarget}
				onOpenChange={(open) => {
					if (!open) setRoleTarget(null);
				}}
			/>
		</Card>
	);
}
