import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

import { useUpdateAdminUserRole } from "../hooks";
import type { AdminUserSummary, SystemRole } from "../types";
import { ROLE_LABELS } from "../utils/user-labels";

interface UserRoleDialogProps {
	user: AdminUserSummary | null;
	onOpenChange: (open: boolean) => void;
}

const ROLE_OPTIONS = Object.keys(ROLE_LABELS) as SystemRole[];

function UserRoleForm({
	user,
	onClose,
}: {
	user: AdminUserSummary;
	onClose: () => void;
}) {
	const mutation = useUpdateAdminUserRole();
	const [role, setRole] = useState<SystemRole>(user.systemRole);

	return (
		<>
			<DialogHeader>
				<DialogTitle>Change system role</DialogTitle>

				<DialogDescription>
					{user.username} is currently {ROLE_LABELS[user.systemRole]}.
				</DialogDescription>
			</DialogHeader>

			<Select
				value={role}
				onValueChange={(value) => setRole(value as SystemRole)}
				disabled={mutation.isPending}
			>
				<SelectTrigger className='w-full' aria-label='System role'>
					<SelectValue />
				</SelectTrigger>

				<SelectContent>
					{ROLE_OPTIONS.map((option) => (
						<SelectItem key={option} value={option}>
							{ROLE_LABELS[option]}
						</SelectItem>
					))}
				</SelectContent>
			</Select>

			{mutation.isError ? (
				<p className='text-sm text-rose-600'>
					{mutation.error instanceof Error
						? mutation.error.message
						: "Unable to update system role"}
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
					disabled={mutation.isPending || role === user.systemRole}
					onClick={() =>
						mutation.mutate(
							{ userId: user.id, systemRole: role },
							{ onSuccess: onClose },
						)
					}
				>
					{mutation.isPending ? "Saving…" : "Save role"}
				</Button>
			</DialogFooter>
		</>
	);
}

export function UserRoleDialog({ user, onOpenChange }: UserRoleDialogProps) {
	return (
		<Dialog open={user !== null} onOpenChange={onOpenChange}>
			<DialogContent className='sm:max-w-md'>
				{user ? (
					<UserRoleForm
						key={user.id}
						user={user}
						onClose={() => onOpenChange(false)}
					/>
				) : null}
			</DialogContent>
		</Dialog>
	);
}
