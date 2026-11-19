import { useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";
import { Link } from "react-router-dom";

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
import { useAdminAccess } from "@/modules/auth/hooks";
import { formatDateTime } from "@/modules/billing/utils/billing-formatters";
import { ADMIN_PERMISSIONS } from "@/shared/permissions/admin-access";
import { TablePagination } from "@/shared/components/TablePagination";

import { useAdminSessions } from "../hooks";
import { RevokeSessionDialog, type RevokeTarget } from "./RevokeSessionDialog";
import type { AdminSystemRole } from "../types";
import { describeUserAgent } from "../utils/describe-user-agent";

const PAGE_SIZE = 20;


const ROLE_LABELS: Record<AdminSystemRole, string> = {
	USER: "User",
	SYSTEM_ADMIN: "System admin",
	SUPER_ADMIN: "Super admin",
};

export function SessionsTable() {
	const [page, setPage] = useState(1);
	const [draftSearch, setDraftSearch] = useState("");
	const [search, setSearch] = useState("");
	const [systemRole, setSystemRole] = useState<AdminSystemRole | "ALL">("ALL");
	const [revokeTarget, setRevokeTarget] = useState<RevokeTarget | null>(null);
	const { data: access } = useAdminAccess();
	const canRevoke =
		access?.permissions.includes(ADMIN_PERMISSIONS.SESSIONS_REVOKE) ?? false;
	const columnCount = canRevoke ? 7 : 6;

	const query = useAdminSessions({
		page,
		limit: PAGE_SIZE,
		search: search || undefined,
		systemRole: systemRole === "ALL" ? undefined : systemRole,
	});

	const hasFilters = search !== "" || systemRole !== "ALL";

	function handleSearch(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setPage(1);
		setSearch(draftSearch.trim());
	}

	function clearFilters() {
		setDraftSearch("");
		setSearch("");
		setSystemRole("ALL");
		setPage(1);
	}

	const items = query.data?.items ?? [];

	return (
		<Card className='gap-0 overflow-hidden py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex items-start justify-between gap-4'>
					<div>
						<CardTitle>Open sessions</CardTitle>

						<CardDescription>
							Signed-in devices that can still refresh their access. Device and
							IP come from the latest sign-in or refresh.
						</CardDescription>
					</div>

					{query.isFetching ? (
						<span className='text-xs text-muted-foreground'>Updating…</span>
					) : null}
				</div>
			</CardHeader>

			<div className='flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center'>
				<form onSubmit={handleSearch} className='flex max-w-md min-w-64 gap-2'>
					<div className='relative flex-1'>
						<Search className='absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />

						<Input
							value={draftSearch}
							onChange={(event) => setDraftSearch(event.target.value)}
							maxLength={100}
							className='pl-9'
							placeholder='Search email or username...'
						/>
					</div>

					<Button type='submit' variant='outline'>
						Search
					</Button>
				</form>

				<Select
					value={systemRole}
					onValueChange={(value) => {
						setSystemRole(value as AdminSystemRole | "ALL");
						setPage(1);
					}}
				>
					<SelectTrigger className='w-44' aria-label='Filter by role'>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ALL'>All roles</SelectItem>
						{(Object.keys(ROLE_LABELS) as AdminSystemRole[]).map((role) => (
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

				{query.data ? (
					<span className='text-sm text-muted-foreground lg:ml-auto'>
						{query.data.total} {query.data.total === 1 ? "session" : "sessions"}
					</span>
				) : null}
			</div>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-56 pl-6'>User</TableHead>
							<TableHead className='min-w-32'>Role</TableHead>
							<TableHead className='min-w-40'>Device</TableHead>
							<TableHead className='min-w-32'>IP address</TableHead>
							<TableHead className='min-w-40'>Last active</TableHead>
							<TableHead className={canRevoke ? "min-w-40" : "min-w-40 pr-6"}>
								Expires
							</TableHead>
							{canRevoke ? (
								<TableHead className='pr-6 text-right'>Actions</TableHead>
							) : null}
						</TableRow>
					</TableHeader>

					<TableBody>
						{query.isPending ? (
							<TableRow>
								<TableCell colSpan={columnCount} className='h-32 text-center text-muted-foreground'>
									Loading sessions…
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell colSpan={columnCount} className='h-32 text-center text-rose-600'>
									{query.error instanceof Error
										? query.error.message
										: "Unable to load sessions"}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell colSpan={columnCount} className='h-32 text-center text-muted-foreground'>
									No open sessions.
								</TableCell>
							</TableRow>
						) : (
							items.map((session) => (
								<TableRow key={session.id}>
									<TableCell className='pl-6'>
										<Link
											to={`/security/users/${session.user.id}`}
											className='text-sm underline-offset-4 hover:underline'
										>
											{session.user.username}
										</Link>
										<p className='mt-0.5 font-mono text-[11px] text-muted-foreground'>
											{session.user.email}
										</p>
									</TableCell>

									<TableCell className='text-sm'>
										{ROLE_LABELS[session.user.systemRole]}
									</TableCell>

									<TableCell className='text-sm' title={session.userAgent ?? undefined}>
										{describeUserAgent(session.userAgent)}
									</TableCell>

									<TableCell className='font-mono text-xs'>
										{session.ipAddress ?? (
											<span className='font-sans text-muted-foreground'>Unknown</span>
										)}
									</TableCell>

									<TableCell className='text-xs text-muted-foreground'>
										{formatDateTime(session.lastActiveAt)}
									</TableCell>

									<TableCell
										className={
											canRevoke
												? "text-xs text-muted-foreground"
												: "pr-6 text-xs text-muted-foreground"
										}
									>
										{formatDateTime(session.expiresAt)}
									</TableCell>

									{canRevoke ? (
										<TableCell className='pr-6 text-right'>
											<div className='flex justify-end gap-2'>
												<Button
													type='button'
													size='sm'
													variant='outline'
													onClick={() => setRevokeTarget({ kind: "session", session })}
												>
													Revoke
												</Button>

												<Button
													type='button'
													size='sm'
													variant='ghost'
													className='text-rose-600'
													onClick={() => setRevokeTarget({ kind: "user", user: session.user })}
												>
													Sign out all
												</Button>
											</div>
										</TableCell>
									) : null}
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

			<RevokeSessionDialog
				target={revokeTarget}
				onOpenChange={(open) => {
					if (!open) {
						setRevokeTarget(null);
					}
				}}
			/>
		</Card>
	);
}
