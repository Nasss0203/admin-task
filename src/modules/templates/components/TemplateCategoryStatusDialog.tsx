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

import { useChangeTemplateCategoryStatus } from "../hooks";
import type { AdminTemplateCategory } from "../types";

interface TemplateCategoryStatusDialogProps {
	category: AdminTemplateCategory | null;
	onOpenChange: (open: boolean) => void;
}

function StatusConfirm({
	category,
	onClose,
}: {
	category: AdminTemplateCategory;
	onClose: () => void;
}) {
	const t = useTranslations("templates.statusDialog");
	const tCommon = useTranslations("common");
	const errorText = useApiErrorMessage();
	const mutation = useChangeTemplateCategoryStatus();
	const activate = !category.is_active;

	return (
		<>
			<DialogHeader>
				<DialogTitle>
					{activate
						? t("activateTitle", { name: category.name })
						: t("deactivateTitle", { name: category.name })}
				</DialogTitle>

				<DialogDescription>
					{activate ? t("activateDescription") : t("deactivateDescription")}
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
					variant={activate ? "default" : "destructive"}
					disabled={mutation.isPending}
					onClick={() =>
						mutation.mutate(
							{ categoryId: category.id, isActive: activate },
							{ onSuccess: onClose },
						)
					}
				>
					{mutation.isPending
						? tCommon("saving")
						: activate
							? t("activate")
							: t("deactivate")}
				</Button>
			</DialogFooter>
		</>
	);
}

export function TemplateCategoryStatusDialog({
	category,
	onOpenChange,
}: TemplateCategoryStatusDialogProps) {
	return (
		<Dialog open={category !== null} onOpenChange={onOpenChange}>
			<DialogContent className='sm:max-w-md'>
				{category ? (
					<StatusConfirm
						key={category.id}
						category={category}
						onClose={() => onOpenChange(false)}
					/>
				) : null}
			</DialogContent>
		</Dialog>
	);
}
