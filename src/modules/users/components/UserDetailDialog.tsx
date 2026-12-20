import type { ReactNode } from "react";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslations } from "use-intl";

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
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";
import { StatusBadge } from "@/shared/components/StatusBadge";

import { useAdminUser } from "../hooks";
import { useRoleLabel } from "../utils/use-role-label";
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
	const t = useTranslations("users.detail");
	const tCommon = useTranslations("common");
	const format = useFormat();
	const errorText = useApiErrorMessage();
	const roleLabel = useRoleLabel();

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-md'>
				<DialogHeader>
					<DialogTitle>{t("title")}</DialogTitle>

					<DialogDescription>
						{t("description")}
					</DialogDescription>
				</DialogHeader>

				{userQuery.isPending ? (
					<div className='flex min-h-48 items-center justify-center gap-2 text-sm text-muted-foreground'>
						<LoaderCircle className='size-4 animate-spin' />
						{t("loading")}
					</div>
				) : userQuery.isError || !user ? (
					<div className='space-y-4 py-8 text-center'>
						<p className='text-sm text-rose-600'>
							{errorText(userQuery.error, t("loadError"))}
						</p>

						<Button
							type='button'
							variant='outline'
							onClick={() => void userQuery.refetch()}
						>
							{tCommon("tryAgain")}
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
							<DetailRow label={t("role")}>
								<Badge variant='secondary' className='font-normal'>
									{roleLabel(user.systemRole)}
								</Badge>
							</DetailRow>

							<DetailRow label={t("status")}>
								<StatusBadge
									status={user.isActive ? "active" : "suspended"}
									label={
										user.isActive
											? tCommon("accountStatus.active")
											: tCommon("accountStatus.locked")
									}
								/>
							</DetailRow>

							<DetailRow label={t("email")}>
								{user.isEmailVerified ? t("verified") : t("notVerified")}
							</DetailRow>

							{user.contactEmail ? (
								<DetailRow label={t("contactEmail")}>
									<span className='break-all'>{user.contactEmail}</span>
								</DetailRow>
							) : null}

							<DetailRow label={t("joined")}>
								{format.dateTime(user.createdAt)}
							</DetailRow>

							<DetailRow label={t("lastUpdated")}>
								{format.dateTime(user.updatedAt)}
							</DetailRow>

							<DetailRow label={t("userId")}>
								<span className='font-mono text-xs'>{user.id}</span>
							</DetailRow>
						</dl>

						<UserWorkspacesSection userId={user.id} />

						<Button asChild variant='outline' size='sm' className='w-full'>
							<Link to={`/security/users/${user.id}`}>
								<ShieldCheck className='size-4' />
								{t("security")}
							</Link>
						</Button>
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
}
