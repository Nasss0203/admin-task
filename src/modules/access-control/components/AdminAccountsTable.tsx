import { useState } from "react";
import { MoreHorizontal } from "lucide-react";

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
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { UserRoleDialog } from "@/modules/users/components/UserRoleDialog";
import { useAdminUsers } from "@/modules/users/hooks";
import type { AdminUserSummary } from "@/modules/users/types";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { TablePagination } from "@/shared/components/TablePagination";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

type AdminRole = "SUPER_ADMIN" | "SYSTEM_ADMIN";

const PAGE_SIZE = 10;

const COLUMN_COUNT = 4;

export function AdminAccountsTable() {
	const [role, setRole] = useState<AdminRole>("SUPER_ADMIN");
	const [page, setPage] = useState(1);
	const [roleTarget, setRoleTarget] = useState<AdminUserSummary | null>(null);

	const { data: access } = useAdminAccess();
	const canUpdateRole =
		access?.permissions.includes(ADMIN_PERMISSIONS.USERS_ROLE_UPDATE) ??
		false;

	const query = useAdminUsers({ page, limit: PAGE_SIZE, systemRole: role });
	const items = query.data?.items ?? [];

	return (
		<Card className='gap-0 overflow-hidden py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex flex-wrap items-start justify-between gap-4'>
					<div>
						<CardTitle>Admin accounts</CardTitle>

						<CardDescription>
							Accounts with a system admin role.
						</CardDescription>
					</div>

					<Select
						value={role}
						onValueChange={(value) => {
							setRole(value as AdminRole);
							setPage(1);
						}}
					>
						<SelectTrigger className='w-44' aria-label='Filter by role'>
							<SelectValue />
						</SelectTrigger>

						<SelectContent>
							<SelectItem value='SUPER_ADMIN'>Super admins</SelectItem>
							<SelectItem value='SYSTEM_ADMIN'>System admins</SelectItem>
						</SelectContent>
					</Select>
				</div>
			</CardHeader>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-64 pl-6'>Admin</TableHead>
							<TableHead>Account</TableHead>
							<TableHead className='min-w-40'>Created</TableHead>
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
									Loading admins…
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
										: "Unable to load admins"}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell
									colSpan={COLUMN_COUNT}
									className='h-32 text-center text-muted-foreground'
								>
									No admins with this role.
								</TableCell>
							</TableRow>
						) : (
							items.map((user) => {
								const isSelf = user.id === access?.userId;

								return (
									<TableRow key={user.id}>
										<TableCell className='pl-6'>
											<div className='flex items-center gap-3'>
												<Avatar className='size-8'>
													<AvatarFallback className='bg-primary/10 text-xs font-semibold text-primary'>
														{user.username.slice(0, 2).toUpperCase()}
													</AvatarFallback>
												</Avatar>

												<div className='min-w-0'>
													<p className='flex items-center gap-2 font-medium'>
														{user.username}
														{isSelf ? (
															<Badge
																variant='secondary'
																className='font-normal'
															>
																You
															</Badge>
														) : null}
													</p>
													<p className='mt-0.5 font-mono text-[11px] text-muted-foreground'>
														{user.email}
													</p>
												</div>
											</div>
										</TableCell>

										<TableCell>
											<StatusBadge
												status={user.isActive ? "active" : "suspended"}
												label={user.isActive ? "Active" : "Locked"}
											/>
										</TableCell>

										<TableCell className='text-xs text-muted-foreground'>
											{formatDateTime(user.createdAt)}
										</TableCell>

										<TableCell className='pr-6 text-right'>
											{canUpdateRole && !isSelf ? (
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
															onSelect={() => setRoleTarget(user)}
														>
															Change role
														</DropdownMenuItem>
													</DropdownMenuContent>
												</DropdownMenu>
											) : null}
										</TableCell>
									</TableRow>
								);
							})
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

			<UserRoleDialog
				user={roleTarget}
				onOpenChange={(open) => {
					if (!open) {
						setRoleTarget(null);
					}
				}}
			/>
		</Card>
	);
}
