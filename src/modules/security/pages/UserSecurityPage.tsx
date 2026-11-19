import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAdminAccess } from "@/modules/auth/hooks";
import { useAdminUser } from "@/modules/users/hooks";
import { ROLE_LABELS } from "@/modules/users/utils/user-labels";
import { ApiError } from "@/shared/api";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { LoginAttemptsTable } from "../components/LoginAttemptsTable";
import { UserIpHistoryCard } from "../components/UserIpHistoryCard";
import { UserSessionsCard } from "../components/UserSessionsCard";

function BackLink() {
	return (
		<Button asChild variant='ghost' size='sm' className='-ml-2'>
			<Link to='/security?tab=sessions'>
				<ArrowLeft className='size-4' />
				Back to sessions
			</Link>
		</Button>
	);
}

function MessageCard({
	title,
	description,
	onRetry,
}: {
	title: string;
	description: string;
	onRetry?: () => void;
}) {
	return (
		<Card className='py-0 shadow-none'>
			<CardContent className='space-y-4 p-10 text-center'>
				<div>
					<p className='font-semibold'>{title}</p>
					<p className='mt-1 text-sm text-muted-foreground'>{description}</p>
				</div>

				{onRetry ? (
					<Button type='button' variant='outline' onClick={onRetry}>
						Try again
					</Button>
				) : null}
			</CardContent>
		</Card>
	);
}

export function UserSecurityPage() {
	const { userId = "" } = useParams();
	const query = useAdminUser(userId);
	const { data: access } = useAdminAccess();
	const canRevoke =
		access?.permissions.includes(ADMIN_PERMISSIONS.SESSIONS_REVOKE) ?? false;

	if (query.isPending) {
		return (
			<div className='space-y-4'>
				<BackLink />
				<p className='text-sm text-muted-foreground'>Loading user…</p>
			</div>
		);
	}

	if (query.isError) {
		const notFound =
			query.error instanceof ApiError &&
			(query.error.isNotFound || query.error.statusCode === 400);

		return (
			<div className='space-y-4'>
				<BackLink />
				<MessageCard
					title={notFound ? "User not found" : "Unable to load user"}
					description={
						notFound
							? "The link may be wrong."
							: query.error instanceof Error
								? query.error.message
								: "Please try again."
					}
					onRetry={notFound ? undefined : () => void query.refetch()}
				/>
			</div>
		);
	}

	const user = query.data;

	return (
		<div className='space-y-6'>
			<BackLink />

			<div className='flex flex-wrap items-center gap-3'>
				<div className='min-w-0'>
					<h1 className='text-xl font-semibold'>{user.username}</h1>
					<p className='truncate font-mono text-xs text-muted-foreground'>
						{user.email}
					</p>
				</div>

				<Badge variant='secondary' className='font-normal'>
					{ROLE_LABELS[user.systemRole]}
				</Badge>

				<StatusBadge
					status={user.isActive ? "active" : "suspended"}
					label={user.isActive ? "Active" : "Locked"}
				/>
			</div>

			<UserSessionsCard
				user={{ id: user.id, username: user.username }}
				canRevoke={canRevoke}
			/>

			<LoginAttemptsTable userId={user.id} />

			<UserIpHistoryCard userId={user.id} />
		</div>
	);
}
