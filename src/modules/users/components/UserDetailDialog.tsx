import type { ReactNode } from "react";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { formatDateTime } from "@/modules/billing/utils/billing-formatters";
import { StatusBadge } from "@/shared/components/StatusBadge";

import { useAdminUser } from "../hooks";
import { ROLE_LABELS } from "../utils/user-labels";
import { UserWorkspacesSection } from "./UserWorkspacesSection";

interface UserDetailDialogProps {
	userId: string | null;
	onOpenChange: (open: boolean) => void;
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className='flex items-center justify-between gap-4 py-2.5'>
			<dt className='text-muted-foreground'>{label}</dt>
			<dd className='text-right font-medium'>{children}</dd>
		</div>
	);
}

export function UserDetailDialog({ userId, onOpenChange }: UserDetailDialogProps) {
	const open = userId !== null;
	const userQuery = useAdminUser(userId);
	const user = userQuery.data;

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-md'>
				<DialogHeader>
					<DialogTitle>User details</DialogTitle>

					<DialogDescription>
						Account information from the platform database.
					</DialogDescription>
				</DialogHeader>

				{userQuery.isPending ? (
					<div className='flex min-h-48 items-center justify-center gap-2 text-sm text-muted-foreground'>
						<LoaderCircle className='size-4 animate-spin' />
						Loading user…
					</div>
				) : userQuery.isError || !user ? (
					<div className='space-y-4 py-8 text-center'>
						<p className='text-sm text-rose-600'>
							{userQuery.error instanceof Error
								? userQuery.error.message
								: "Unable to load user"}
						</p>

						<Button
							type='button'
							variant='outline'
							onClick={() => void userQuery.refetch()}
						>
							Try again
						</Button>
					</div>
				) : (
					<div className='space-y-4'>
						<div className='flex items-center gap-3'>
							<Avatar className='size-12'>
								{user.avatarUrl ? (
									<AvatarImage src={user.avatarUrl} alt='' />
								) : null}
								<AvatarFallback className='bg-primary/10 font-semibold text-primary'>
									{user.username.slice(0, 2).toUpperCase()}
								</AvatarFallback>
							</Avatar>

							<div className='min-w-0'>
								<p className='truncate font-semibold'>
									{user.username}
								</p>
								<p className='truncate font-mono text-xs text-muted-foreground'>
									{user.email}
								</p>
							</div>
						</div>

						<dl className='divide-y border-y text-sm'>
							<DetailRow label='Role'>
								<Badge variant='secondary' className='font-normal'>
									{ROLE_LABELS[user.systemRole]}
								</Badge>
							</DetailRow>

							<DetailRow label='Status'>
								<StatusBadge
									status={user.isActive ? "active" : "suspended"}
									label={user.isActive ? "Active" : "Locked"}
								/>
							</DetailRow>

							<DetailRow label='Email'>
								{user.isEmailVerified ? "Verified" : "Not verified"}
							</DetailRow>

							<DetailRow label='Joined'>
								{formatDateTime(user.createdAt)}
							</DetailRow>

							<DetailRow label='Last updated'>
								{formatDateTime(user.updatedAt)}
							</DetailRow>

							<DetailRow label='User ID'>
								<span className='font-mono text-xs'>{user.id}</span>
							</DetailRow>
						</dl>

						<UserWorkspacesSection userId={user.id} />

						<Button asChild variant='outline' size='sm' className='w-full'>
							<Link to={`/security/users/${user.id}`}>
								<ShieldCheck className='size-4' />
								Security
							</Link>
						</Button>
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
}
