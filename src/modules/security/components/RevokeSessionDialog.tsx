import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

import { useRevokeAdminSession, useRevokeAdminUserSessions } from "../hooks";
import type { AdminSession } from "../types";

export type RevokeUser = Pick<AdminSession["user"], "id" | "username">;

export type RevokeTarget =
	| { kind: "session"; session: AdminSession }
	| { kind: "user"; user: RevokeUser };

interface RevokeSessionDialogProps {
	target: RevokeTarget | null;
	onOpenChange: (open: boolean) => void;
}

function RevokeSessionForm({
	target,
	onClose,
}: {
	target: RevokeTarget;
	onClose: () => void;
}) {
	const revokeSession = useRevokeAdminSession();
	const revokeUserSessions = useRevokeAdminUserSessions();
	const mutation = target.kind === "session" ? revokeSession : revokeUserSessions;
	const user = target.kind === "session" ? target.session.user : target.user;

	function confirm() {
		if (target.kind === "session") {
			revokeSession.mutate(target.session.id, { onSuccess: onClose });
			return;
		}

		revokeUserSessions.mutate(user.id, { onSuccess: onClose });
	}

	return (
		<>
			<DialogHeader>
				<DialogTitle>
					{target.kind === "session" ? "Revoke this session?" : "Sign out all sessions?"}
				</DialogTitle>

				<DialogDescription>
					{target.kind === "session"
						? `${user.username} can no longer refresh on this device.`
						: `Every open session of ${user.username} will be revoked.`}{" "}
					Pages already open stay usable until their access token expires,
					so they are signed out within 15 minutes.
				</DialogDescription>
			</DialogHeader>

			{mutation.isError ? (
				<p className='text-sm text-rose-600'>
					{mutation.error instanceof Error
						? mutation.error.message
						: "Unable to revoke the session"}
				</p>
			) : null}

			<DialogFooter>
				<Button
					type='button'
					variant='outline'
					disabled={mutation.isPending}
					onClick={onClose}
				>
					Cancel
				</Button>

				<Button
					type='button'
					variant='destructive'
					disabled={mutation.isPending}
					onClick={confirm}
				>
					{mutation.isPending
						? "Revoking…"
						: target.kind === "session"
							? "Revoke session"
							: "Sign out all"}
				</Button>
			</DialogFooter>
		</>
	);
}

export function RevokeSessionDialog({
	target,
	onOpenChange,
}: RevokeSessionDialogProps) {
	return (
		<Dialog open={target !== null} onOpenChange={onOpenChange}>
			<DialogContent className='sm:max-w-md'>
				{target ? (
					<RevokeSessionForm
						key={target.kind === "session" ? target.session.id : target.user.id}
						target={target}
						onClose={() => onOpenChange(false)}
					/>
				) : null}
			</DialogContent>
		</Dialog>
	);
}
