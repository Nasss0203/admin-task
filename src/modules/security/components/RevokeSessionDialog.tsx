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
	const t = useTranslations("security.revokeDialog");
	const tSecurity = useTranslations("security");
	const tCommon = useTranslations("common");
	const errorText = useApiErrorMessage();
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
					{target.kind === "session" ? t("sessionTitle") : t("userTitle")}
				</DialogTitle>

				<DialogDescription>
					{target.kind === "session"
						? t("sessionDescription", { name: user.username })
						: t("userDescription", { name: user.username })}{" "}
					{t("tokenNote")}
				</DialogDescription>
			</DialogHeader>

			{mutation.isError ? (
				<p className='text-sm text-rose-600'>
					{errorText(mutation.error, t("error"))}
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
					variant='destructive'
					disabled={mutation.isPending}
					onClick={confirm}
				>
					{mutation.isPending
						? t("revoking")
						: target.kind === "session"
							? t("revokeSession")
							: tSecurity("signOutAll")}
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
