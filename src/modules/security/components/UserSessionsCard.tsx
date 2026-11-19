import { useState } from "react";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
	Card,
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
import { formatDateTime } from "@/modules/billing/utils/billing-formatters";
import { TablePagination } from "@/shared/components/TablePagination";

import { useAdminSessions } from "../hooks";
import {
	RevokeSessionDialog,
	type RevokeTarget,
	type RevokeUser,
} from "./RevokeSessionDialog";
import { describeUserAgent } from "../utils/describe-user-agent";

const PAGE_SIZE = 20;

interface UserSessionsCardProps {
	user: RevokeUser;
	canRevoke: boolean;
}

export function UserSessionsCard({ user, canRevoke }: UserSessionsCardProps) {
	const [page, setPage] = useState(1);
	const [revokeTarget, setRevokeTarget] = useState<RevokeTarget | null>(null);
	const query = useAdminSessions({ userId: user.id, page, limit: PAGE_SIZE });
	const items = query.data?.items ?? [];
	const total = query.data?.total ?? 0;
	const columnCount = canRevoke ? 5 : 4;

	return (
		<Card className='gap-0 overflow-hidden py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex flex-wrap items-start justify-between gap-3'>
					<div>
						<CardTitle>Open sessions</CardTitle>

						<CardDescription>
							Devices of this user that can still refresh their access.
						</CardDescription>
					</div>

					{canRevoke ? (
						<Button
							type='button'
							size='sm'
							variant='outline'
							className='text-rose-600'
							disabled={total === 0}
							onClick={() => setRevokeTarget({ kind: "user", user })}
						>
							<LogOut className='size-4' />
							Sign out all
						</Button>
					) : null}
				</div>
			</CardHeader>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-40 pl-6'>Device</TableHead>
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
								<TableCell colSpan={columnCount} className='h-28 text-center text-muted-foreground'>
									Loading sessions…
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell colSpan={columnCount} className='h-28 text-center text-rose-600'>
									{query.error instanceof Error
										? query.error.message
										: "Unable to load sessions"}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell colSpan={columnCount} className='h-28 text-center text-muted-foreground'>
									No open sessions.
								</TableCell>
							</TableRow>
						) : (
							items.map((session) => (
								<TableRow key={session.id}>
									<TableCell className='pl-6 text-sm' title={session.userAgent ?? undefined}>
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
											<Button
												type='button'
												size='sm'
												variant='outline'
												onClick={() => setRevokeTarget({ kind: "session", session })}
											>
												Revoke
											</Button>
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
				total={total}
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
