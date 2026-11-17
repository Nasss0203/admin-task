import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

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
	const mutation = useChangeTemplateCategoryStatus();
	const activate = !category.is_active;

	return (
		<>
			<DialogHeader>
				<DialogTitle>
					{activate ? "Activate" : "Deactivate"} {category.name}?
				</DialogTitle>

				<DialogDescription>
					{activate
						? "The category will be shown on the marketplace again."
						: "The category will be hidden from the marketplace. Templates keep their category."}
				</DialogDescription>
			</DialogHeader>

			{mutation.isError ? (
				<p className='text-sm text-rose-600'>
					{mutation.error instanceof Error
						? mutation.error.message
						: "Unable to change status"}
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
					variant={activate ? "default" : "destructive"}
					disabled={mutation.isPending}
					onClick={() =>
						mutation.mutate(
							{ categoryId: category.id, isActive: activate },
							{ onSuccess: onClose },
						)
					}
				>
					{mutation.isPending ? "Saving…" : activate ? "Activate" : "Deactivate"}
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
