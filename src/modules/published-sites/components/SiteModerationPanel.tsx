import { useState } from "react";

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
import { formatDateTime } from "@/modules/billing/utils/billing-formatters";

import { useDisablePublishedSite, useRestorePublishedSite } from "../hooks";
import type { AdminPublishedSite } from "../types";

const MIN_REASON_LENGTH = 3;
const MAX_REASON_LENGTH = 500;

function errorText(error: unknown, fallback: string) {
	return error instanceof Error ? error.message : fallback;
}

function DisableSiteForm({
	site,
	onClose,
}: {
	site: AdminPublishedSite;
	onClose: () => void;
}) {
	const mutation = useDisablePublishedSite();
	const [reason, setReason] = useState("");
	const trimmed = reason.trim();
	const valid =
		trimmed.length >= MIN_REASON_LENGTH && trimmed.length <= MAX_REASON_LENGTH;

	return (
		<>
			<DialogHeader>
				<DialogTitle>Remove {site.subdomain}</DialogTitle>

				<DialogDescription>
					Visitors will no longer be able to open this site, and the owner
					cannot publish it again until an admin lifts the removal.
				</DialogDescription>
			</DialogHeader>

			<div className='space-y-2'>
				<Label htmlFor='site-removal-reason'>Reason</Label>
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
					{trimmed.length} / {MAX_REASON_LENGTH} characters, at least{" "}
					{MIN_REASON_LENGTH}.
				</p>
			</div>

			{mutation.isError ? (
				<p className='text-sm text-rose-600'>
					{errorText(mutation.error, "Unable to remove site")}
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
					disabled={mutation.isPending || !valid}
					onClick={() =>
						mutation.mutate(
							{ siteId: site.id, reason: trimmed },
							{ onSuccess: onClose },
						)
					}
				>
					{mutation.isPending ? "Removing…" : "Remove site"}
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
						<CardTitle>Moderation</CardTitle>
						<CardDescription>
							{moderation
								? "This site was removed by an admin. Lifting the removal lets the owner publish it again; it stays offline until they do."
								: "Remove this site if it breaks the content rules."}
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
								{restore.isPending ? "Lifting…" : "Lift removal"}
							</Button>
						) : (
							<Button
								type='button'
								variant='destructive'
								onClick={() => setDialogOpen(true)}
							>
								Remove site
							</Button>
						)
					) : null}
				</div>
			</CardHeader>

			{moderation ? (
				<CardContent className='p-6'>
					<dl className='grid gap-4 sm:grid-cols-3'>
						<div>
							<dt className='text-xs text-muted-foreground'>Removed by</dt>
							<dd className='mt-1 text-sm'>
								{moderation.disabledBy
									? `${moderation.disabledBy.username} · ${moderation.disabledBy.email}`
									: "—"}
							</dd>
						</div>
						<div>
							<dt className='text-xs text-muted-foreground'>Removed at</dt>
							<dd className='mt-1 text-sm'>
								{formatDateTime(moderation.disabledAt)}
							</dd>
						</div>
						<div className='sm:col-span-3'>
							<dt className='text-xs text-muted-foreground'>Reason</dt>
							<dd className='mt-1 text-sm whitespace-pre-wrap'>
								{moderation.reason ?? "—"}
							</dd>
						</div>
					</dl>
				</CardContent>
			) : null}

			{restore.isError ? (
				<p className='px-6 pb-4 text-sm text-rose-600'>
					{errorText(restore.error, "Unable to lift removal")}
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
