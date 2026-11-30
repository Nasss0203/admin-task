import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";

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
	const t = useTranslations("users.statusDialog");
	const tCommon = useTranslations("common");
	const errorText = useApiErrorMessage();

	return (
		<>
			<DialogHeader>
				<DialogTitle>
					{willLock ? t("lockTitle") : t("unlockTitle")}
				</DialogTitle>

				<DialogDescription>
					{willLock
						? t("lockDescription", { name: user.username })
						: t("unlockDescription", { name: user.username })}
				</DialogDescription>
			</DialogHeader>

			{mutation.isError ? (
				<p className='text-sm text-rose-600'>
					{errorText(mutation.error, t("saveError"))}
				</p>
			) : null}

			<DialogFooter>
				<Button
					type='button'
					variant='outline'
					disabled={mutation.isPending}
					onClick={onClose}
				>
					{tCommon("cancel")}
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
						? tCommon("saving")
						: willLock
							? t("lockTitle")
							: t("unlockTitle")}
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
