import { useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";
import { Link } from "react-router-dom";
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
import { useAdminAccess } from "@/modules/auth/hooks";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";
import { useRoleLabel } from "@/modules/users/utils/use-role-label";
import { SYSTEM_ROLES } from "@/modules/users/utils/user-labels";
import { ADMIN_PERMISSIONS } from "@/shared/permissions/admin-access";
import { TablePagination } from "@/shared/components/TablePagination";

import { useAdminSessions } from "../hooks";
import { RevokeSessionDialog, type RevokeTarget } from "./RevokeSessionDialog";
import type { AdminSystemRole } from "../types";
import { useSecurityLabels } from "../utils/use-security-labels";

const PAGE_SIZE = 20;


export function SessionsTable() {
	const t = useTranslations("security");
	const tCommon = useTranslations("common");
	const format = useFormat();
	const errorText = useApiErrorMessage();
	const labels = useSecurityLabels();
	const roleLabel = useRoleLabel();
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
						<CardTitle>{t("sessions.title")}</CardTitle>

						<CardDescription>
							{t("sessions.description")}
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
							placeholder={t("sessions.searchPlaceholder")}
						/>
					</div>

					<Button type='submit' variant='outline'>
						{tCommon("search")}
					</Button>
				</form>

				<Select
					value={systemRole}
					onValueChange={(value) => {
						setSystemRole(value as AdminSystemRole | "ALL");
						setPage(1);
					}}
				>
					<SelectTrigger className='w-44' aria-label={tCommon("filterByRole")}>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ALL'>{t("sessions.allRoles")}</SelectItem>
						{SYSTEM_ROLES.map((role) => (
							<SelectItem key={role} value={role}>
								{roleLabel(role)}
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
						{t("sessions.count", { count: query.data.total })}
					</span>
				) : null}
			</div>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-56 pl-6'>{t("columns.user")}</TableHead>
							<TableHead className='min-w-32'>{t("columns.role")}</TableHead>
							<TableHead className='min-w-40'>{t("columns.device")}</TableHead>
							<TableHead className='min-w-32'>{t("columns.ipAddress")}</TableHead>
							<TableHead className='min-w-40'>{t("columns.lastActive")}</TableHead>
							<TableHead className={canRevoke ? "min-w-40" : "min-w-40 pr-6"}>
								{t("columns.expires")}
							</TableHead>
							{canRevoke ? (
								<TableHead className='pr-6 text-right'>{t("columns.actions")}</TableHead>
							) : null}
						</TableRow>
					</TableHeader>

					<TableBody>
						{query.isPending ? (
							<TableRow>
								<TableCell colSpan={columnCount} className='h-32 text-center text-muted-foreground'>
									{t("sessions.loading")}
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell colSpan={columnCount} className='h-32 text-center text-rose-600'>
									{errorText(query.error, t("sessions.loadError"))}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell colSpan={columnCount} className='h-32 text-center text-muted-foreground'>
									{t("sessions.empty")}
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
										{roleLabel(session.user.systemRole)}
									</TableCell>

									<TableCell className='text-sm' title={session.userAgent ?? undefined}>
										{labels.userAgent(session.userAgent)}
									</TableCell>

									<TableCell className='font-mono text-xs'>
										{session.ipAddress ?? (
											<span className='font-sans text-muted-foreground'>{t("unknown")}</span>
										)}
									</TableCell>

									<TableCell className='text-xs text-muted-foreground'>
										{format.dateTime(session.lastActiveAt)}
									</TableCell>

									<TableCell
										className={
											canRevoke
												? "text-xs text-muted-foreground"
												: "pr-6 text-xs text-muted-foreground"
										}
									>
										{format.dateTime(session.expiresAt)}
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
													{t("revoke")}
												</Button>

												<Button
													type='button'
													size='sm'
													variant='ghost'
													className='text-rose-600'
													onClick={() => setRevokeTarget({ kind: "user", user: session.user })}
												>
													{t("signOutAll")}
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
