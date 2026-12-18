import { useState, type FormEvent } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";

import { useInviteAdmin, useResendAdminInvitation } from "../hooks";
import type {
	AdminInvitationResult,
	AdminUserSummary,
	InvitableSystemRole,
} from "../types";
import { useRoleLabel } from "../utils/use-role-label";

const INVITABLE_ROLES: InvitableSystemRole[] = ["SYSTEM_ADMIN", "SUPER_ADMIN"];

function InvitationResult({
	result,
	onClose,
}: {
	result: AdminInvitationResult;
	onClose: () => void;
}) {
	const t = useTranslations("users.inviteDialog");
	const tCommon = useTranslations("common");
	const format = useFormat();

	return (
		<>
			<p
				role='status'
				className={
					result.invitationSent
						? "text-sm text-emerald-600"
						: "text-sm text-amber-600"
				}
			>
				{result.invitationSent
					? t("sent", {
							email: result.email,
							expiresAt: format.dateTime(result.activationExpiresAt),
						})
					: t("notSent", { email: result.email })}
			</p>

			<DialogFooter>
				<Button type='button' onClick={onClose}>
					{tCommon("close")}
				</Button>
			</DialogFooter>
		</>
	);
}

function InviteAdminForm({ onClose }: { onClose: () => void }) {
	const t = useTranslations("users.inviteDialog");
	const tCommon = useTranslations("common");
	const errorText = useApiErrorMessage();
	const roleLabel = useRoleLabel();
	const mutation = useInviteAdmin();
	const [email, setEmail] = useState("");
	const [role, setRole] = useState<InvitableSystemRole>("SYSTEM_ADMIN");

	if (mutation.data) {
		return <InvitationResult result={mutation.data} onClose={onClose} />;
	}

	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		mutation.mutate({ email: email.trim(), systemRole: role });
	};

	return (
		<form className='space-y-4' onSubmit={submit}>
			<div className='space-y-2'>
				<Label htmlFor='invite-admin-email'>{t("emailLabel")}</Label>
				<Input
					id='invite-admin-email'
					type='email'
					required
					autoComplete='off'
					value={email}
					disabled={mutation.isPending}
					onChange={(event) => setEmail(event.target.value)}
				/>
			</div>

			<div className='space-y-2'>
				<Label>{t("roleLabel")}</Label>
				<Select
					value={role}
					disabled={mutation.isPending}
					onValueChange={(value) => setRole(value as InvitableSystemRole)}
				>
					<SelectTrigger className='w-full' aria-label={t("roleLabel")}>
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						{INVITABLE_ROLES.map((option) => (
							<SelectItem key={option} value={option}>
								{roleLabel(option)}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>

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
				<Button type='submit' disabled={mutation.isPending || !email.trim()}>
					{mutation.isPending ? t("sending") : t("submit")}
				</Button>
			</DialogFooter>
		</form>
	);
}

export function InviteAdminDialog({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const t = useTranslations("users.inviteDialog");

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className='sm:max-w-md'>
				<DialogHeader>
					<DialogTitle>{t("title")}</DialogTitle>
					<DialogDescription>{t("description")}</DialogDescription>
				</DialogHeader>
				{open ? <InviteAdminForm onClose={() => onOpenChange(false)} /> : null}
			</DialogContent>
		</Dialog>
	);
}

function ResendInvitationBody({
	user,
	onClose,
}: {
	user: AdminUserSummary;
	onClose: () => void;
}) {
	const t = useTranslations("users.resendDialog");
	const tCommon = useTranslations("common");
	const errorText = useApiErrorMessage();
	const mutation = useResendAdminInvitation();

	if (mutation.data) {
		return <InvitationResult result={mutation.data} onClose={onClose} />;
	}

	return (
		<>
			<p className='text-sm text-muted-foreground'>
				{t("description", { email: user.email })}
			</p>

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
					disabled={mutation.isPending}
					onClick={() => mutation.mutate(user.id)}
				>
					{mutation.isPending ? t("sending") : t("submit")}
				</Button>
			</DialogFooter>
		</>
	);
}

export function ResendInvitationDialog({
	user,
	onOpenChange,
}: {
	user: AdminUserSummary | null;
	onOpenChange: (open: boolean) => void;
}) {
	const t = useTranslations("users.resendDialog");

	return (
		<Dialog open={user !== null} onOpenChange={onOpenChange}>
			<DialogContent className='sm:max-w-md'>
				<DialogHeader>
					<DialogTitle>{t("title")}</DialogTitle>
				</DialogHeader>
				{user ? (
					<ResendInvitationBody
						key={user.id}
						user={user}
						onClose={() => onOpenChange(false)}
					/>
				) : null}
			</DialogContent>
		</Dialog>
	);
}
