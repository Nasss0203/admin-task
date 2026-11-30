import { useState } from "react";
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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";

import { useUpdateAdminUserRole } from "../hooks";
import type { AdminUserSummary, SystemRole } from "../types";
import { useRoleLabel } from "../utils/use-role-label";
import { SYSTEM_ROLES } from "../utils/user-labels";

interface UserRoleDialogProps {
	user: AdminUserSummary | null;
	onOpenChange: (open: boolean) => void;
}

function UserRoleForm({
	user,
	onClose,
}: {
	user: AdminUserSummary;
	onClose: () => void;
}) {
	const mutation = useUpdateAdminUserRole();
	const [role, setRole] = useState<SystemRole>(user.systemRole);
	const t = useTranslations("users.roleDialog");
	const tCommon = useTranslations("common");
	const errorText = useApiErrorMessage();
	const roleLabel = useRoleLabel();

	return (
		<>
			<DialogHeader>
				<DialogTitle>{t("title")}</DialogTitle>

				<DialogDescription>
					{t("current", {
						name: user.username,
						role: roleLabel(user.systemRole),
					})}
				</DialogDescription>
			</DialogHeader>

			<Select
				value={role}
				onValueChange={(value) => setRole(value as SystemRole)}
				disabled={mutation.isPending}
			>
				<SelectTrigger className='w-full' aria-label={t("roleLabel")}>
					<SelectValue />
				</SelectTrigger>

				<SelectContent>
					{SYSTEM_ROLES.map((option) => (
						<SelectItem key={option} value={option}>
							{roleLabel(option)}
						</SelectItem>
					))}
				</SelectContent>
			</Select>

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
					disabled={mutation.isPending || role === user.systemRole}
					onClick={() =>
						mutation.mutate(
							{ userId: user.id, systemRole: role },
							{ onSuccess: onClose },
						)
					}
				>
					{mutation.isPending ? tCommon("saving") : t("save")}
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
