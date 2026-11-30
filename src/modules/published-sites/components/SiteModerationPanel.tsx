import { useState } from "react";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";

import { useDisablePublishedSite, useRestorePublishedSite } from "../hooks";
import type { AdminPublishedSite } from "../types";

const MIN_REASON_LENGTH = 3;
const MAX_REASON_LENGTH = 500;

function DisableSiteForm({
	site,
	onClose,
}: {
	site: AdminPublishedSite;
	onClose: () => void;
}) {
	const t = useTranslations("publishedSites.moderation");
	const tCommon = useTranslations("common");
	const errorText = useApiErrorMessage();
	const mutation = useDisablePublishedSite();
	const [reason, setReason] = useState("");
	const trimmed = reason.trim();
	const valid =
		trimmed.length >= MIN_REASON_LENGTH && trimmed.length <= MAX_REASON_LENGTH;

	return (
		<>
			<DialogHeader>
				<DialogTitle>{t("dialogTitle", { name: site.subdomain })}</DialogTitle>

				<DialogDescription>
					{t("dialogDescription")}
				</DialogDescription>
			</DialogHeader>

			<div className='space-y-2'>
				<Label htmlFor='site-removal-reason'>{t("reason")}</Label>
				<textarea
					id='site-removal-reason'
					value={reason}
					onChange={(event) => setReason(event.target.value)}
					rows={4}
					maxLength={MAX_REASON_LENGTH}
					disabled={mutation.isPending}
					className='w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50'
				/>
				<p className='text-xs text-muted-foreground'>
					{t("reasonLength", {
						length: trimmed.length,
						max: MAX_REASON_LENGTH,
						min: MIN_REASON_LENGTH,
					})}
				</p>
			</div>

			{mutation.isError ? (
				<p className='text-sm text-rose-600'>
					{errorText(mutation.error, t("removeError"))}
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
					disabled={mutation.isPending || !valid}
					onClick={() =>
						mutation.mutate(
							{ siteId: site.id, reason: trimmed },
							{ onSuccess: onClose },
						)
					}
				>
					{mutation.isPending ? t("removing") : t("removeSite")}
				</Button>
			</DialogFooter>
		</>
	);
}

export function SiteModerationPanel({
	site,
	canModerate,
}: {
	site: AdminPublishedSite;
	canModerate: boolean;
}) {
	const t = useTranslations("publishedSites.moderation");
	const format = useFormat();
	const errorText = useApiErrorMessage();
	const [dialogOpen, setDialogOpen] = useState(false);
	const restore = useRestorePublishedSite();
	const moderation = site.moderation;

	if (!moderation && !canModerate) {
		return null;
	}

	return (
		<Card className='py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex flex-wrap items-start justify-between gap-3'>
					<div>
						<CardTitle>{t("title")}</CardTitle>
						<CardDescription>
							{moderation ? t("removedDescription") : t("activeDescription")}
						</CardDescription>
					</div>

					{canModerate ? (
						moderation ? (
							<Button
								type='button'
								variant='outline'
								disabled={restore.isPending}
								onClick={() => restore.mutate(site.id)}
							>
								{restore.isPending ? t("lifting") : t("lift")}
							</Button>
						) : (
							<Button
								type='button'
								variant='destructive'
								onClick={() => setDialogOpen(true)}
							>
								{t("removeSite")}
							</Button>
						)
					) : null}
				</div>
			</CardHeader>

			{moderation ? (
				<CardContent className='p-6'>
					<dl className='grid gap-4 sm:grid-cols-3'>
						<div>
							<dt className='text-xs text-muted-foreground'>{t("removedBy")}</dt>
							<dd className='mt-1 text-sm'>
								{moderation.disabledBy
									? `${moderation.disabledBy.username} · ${moderation.disabledBy.email}`
									: "—"}
							</dd>
						</div>
						<div>
							<dt className='text-xs text-muted-foreground'>{t("removedAt")}</dt>
							<dd className='mt-1 text-sm'>
								{format.dateTime(moderation.disabledAt)}
							</dd>
						</div>
						<div className='sm:col-span-3'>
							<dt className='text-xs text-muted-foreground'>{t("reason")}</dt>
							<dd className='mt-1 text-sm whitespace-pre-wrap'>
								{moderation.reason ?? "—"}
							</dd>
						</div>
					</dl>
				</CardContent>
			) : null}

			{restore.isError ? (
				<p className='px-6 pb-4 text-sm text-rose-600'>
					{errorText(restore.error, t("liftError"))}
				</p>
			) : null}

			<Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
				<DialogContent className='sm:max-w-md'>
					{dialogOpen ? (
						<DisableSiteForm site={site} onClose={() => setDialogOpen(false)} />
					) : null}
				</DialogContent>
			</Dialog>
		</Card>
	);
}
