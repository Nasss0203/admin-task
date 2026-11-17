import { useState, type FormEvent } from "react";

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
import { ApiError } from "@/shared/api";

import { useSaveTemplateCategory } from "../hooks";
import type { AdminTemplateCategory, TemplateCategoryInput } from "../types";

interface TemplateCategoryDialogProps {
	open: boolean;
	category: AdminTemplateCategory | null;
	onOpenChange: (open: boolean) => void;
}

interface FormValues {
	name: string;
	slug: string;
	description: string;
	sortOrder: string;
}

function initialValues(category: AdminTemplateCategory | null): FormValues {
	return {
		name: category?.name ?? "",
		slug: category?.slug ?? "",
		description: category?.description ?? "",
		sortOrder: category ? String(category.sort_order) : "",
	};
}

function createInput(values: FormValues): TemplateCategoryInput {
	return {
		name: values.name.trim(),
		...(values.slug.trim() ? { slug: values.slug.trim() } : {}),
		...(values.description.trim()
			? { description: values.description.trim() }
			: {}),
		...(values.sortOrder !== "" ? { sort_order: Number(values.sortOrder) } : {}),
	};
}

function changedInput(
	category: AdminTemplateCategory,
	values: FormValues,
): TemplateCategoryInput {
	const input: TemplateCategoryInput = {};
	const description = values.description.trim() || null;

	if (values.name.trim() !== category.name) {
		input.name = values.name.trim();
	}

	if (values.slug.trim() && values.slug.trim() !== category.slug) {
		input.slug = values.slug.trim();
	}

	if (description !== category.description) {
		input.description = description;
	}

	if (values.sortOrder !== "" && Number(values.sortOrder) !== category.sort_order) {
		input.sort_order = Number(values.sortOrder);
	}

	return input;
}

function CategoryForm({
	category,
	onClose,
}: {
	category: AdminTemplateCategory | null;
	onClose: () => void;
}) {
	const mutation = useSaveTemplateCategory();
	const [values, setValues] = useState(() => initialValues(category));

	const input = category ? changedInput(category, values) : createInput(values);
	const hasChanges = category ? Object.keys(input).length > 0 : true;
	const slugTaken =
		mutation.error instanceof ApiError && mutation.error.statusCode === 409;

	function update(field: keyof FormValues, value: string) {
		setValues((current) => ({ ...current, [field]: value }));
	}

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (!hasChanges) {
			return;
		}

		mutation.mutate(
			{ categoryId: category?.id, input },
			{ onSuccess: onClose },
		);
	}

	return (
		<form onSubmit={handleSubmit} className='space-y-4'>
			<DialogHeader>
				<DialogTitle>{category ? "Edit category" : "New category"}</DialogTitle>

				<DialogDescription>
					Categories group templates on the marketplace.
				</DialogDescription>
			</DialogHeader>

			<div className='space-y-2'>
				<Label htmlFor='category-name'>Name</Label>
				<Input
					id='category-name'
					value={values.name}
					onChange={(event) => update("name", event.target.value)}
					required
					maxLength={100}
					disabled={mutation.isPending}
				/>
			</div>

			<div className='space-y-2'>
				<Label htmlFor='category-slug'>Slug</Label>
				<Input
					id='category-slug'
					value={values.slug}
					onChange={(event) => update("slug", event.target.value)}
					maxLength={100}
					aria-invalid={slugTaken}
					placeholder={category ? undefined : "Leave empty to generate from name"}
					disabled={mutation.isPending}
					className='font-mono'
				/>
				{slugTaken ? (
					<p className='text-xs text-rose-600'>{mutation.error?.message}</p>
				) : null}
			</div>

			<div className='space-y-2'>
				<Label htmlFor='category-description'>Description</Label>
				<textarea
					id='category-description'
					value={values.description}
					onChange={(event) => update("description", event.target.value)}
					rows={3}
					disabled={mutation.isPending}
					className='w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50'
				/>
			</div>

			<div className='space-y-2'>
				<Label htmlFor='category-sort-order'>Sort order</Label>
				<Input
					id='category-sort-order'
					type='number'
					min={0}
					step={1}
					value={values.sortOrder}
					onChange={(event) => update("sortOrder", event.target.value)}
					placeholder='0'
					disabled={mutation.isPending}
					className='w-32'
				/>
			</div>

			{mutation.isError && !slugTaken ? (
				<p className='text-sm text-rose-600'>
					{mutation.error instanceof Error
						? mutation.error.message
						: "Unable to save category"}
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

				<Button type='submit' disabled={mutation.isPending || !hasChanges}>
					{mutation.isPending ? "Saving…" : category ? "Save changes" : "Create"}
				</Button>
			</DialogFooter>
		</form>
	);
}

export function TemplateCategoryDialog({
	open,
	category,
	onOpenChange,
}: TemplateCategoryDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className='sm:max-w-md'>
				{open ? (
					<CategoryForm
						key={category?.id ?? "new"}
						category={category}
						onClose={() => onOpenChange(false)}
					/>
				) : null}
			</DialogContent>
		</Dialog>
	);
}
