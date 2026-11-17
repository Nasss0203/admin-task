import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

import { useUpdateAdminUserStatus } from "../hooks";
import type { AdminUserSummary } from "../types";

interface UserStatusDialogProps {
	user: AdminUserSummary | null;
	onOpenChange: (open: boolean) => void;
}

function UserStatusForm({
	user,
	onClose,
}: {
	user: AdminUserSummary;
	onClose: () => void;
}) {
	const mutation = useUpdateAdminUserStatus();
	const willLock = user.isActive;

	return (
		<>
			<DialogHeader>
				<DialogTitle>
					{willLock ? "Lock account" : "Unlock account"}
				</DialogTitle>

				<DialogDescription>
					{willLock
						? `${user.username} will be signed out and cannot sign in until the account is unlocked.`
						: `${user.username} will be able to sign in again.`}
				</DialogDescription>
			</DialogHeader>

			{mutation.isError ? (
				<p className='text-sm text-rose-600'>
					{mutation.error instanceof Error
						? mutation.error.message
						: "Unable to update account status"}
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
					variant={willLock ? "destructive" : "default"}
					disabled={mutation.isPending}
					onClick={() =>
						mutation.mutate(
							{ userId: user.id, isActive: !user.isActive },
							{ onSuccess: onClose },
						)
					}
				>
					{mutation.isPending
						? "Saving…"
						: willLock
							? "Lock account"
							: "Unlock account"}
				</Button>
			</DialogFooter>
		</>
	);
}

export function UserStatusDialog({ user, onOpenChange }: UserStatusDialogProps) {
	return (
		<Dialog open={user !== null} onOpenChange={onOpenChange}>
			<DialogContent className='sm:max-w-md'>
				{user ? (
					<UserStatusForm
						key={user.id}
						user={user}
						onClose={() => onOpenChange(false)}
					/>
				) : null}
			</DialogContent>
		</Dialog>
	);
}
