import { useState } from "react";
import { MoreHorizontal, Plus, Search, X } from "lucide-react";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useFormat } from "@/i18n/use-format";
import { StatusBadge } from "@/shared/components/StatusBadge";

import type { AdminTemplateCategory } from "../types";
import { TemplateCategoryDialog } from "./TemplateCategoryDialog";
import { TemplateCategoryStatusDialog } from "./TemplateCategoryStatusDialog";

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

const COLUMN_COUNT = 6;

interface TemplateCategoriesTableProps {
	categories: AdminTemplateCategory[];
	isFetching: boolean;
	canCreate: boolean;
	canUpdate: boolean;
}

function matches(
	category: AdminTemplateCategory,
	search: string,
	status: StatusFilter,
): boolean {
	const term = search.trim().toLowerCase();

	if (status === "ACTIVE" && !category.is_active) {
		return false;
	}

	if (status === "INACTIVE" && category.is_active) {
		return false;
	}

	return (
		term === "" ||
		category.name.toLowerCase().includes(term) ||
		category.slug.toLowerCase().includes(term)
	);
}

export function TemplateCategoriesTable({
	categories,
	isFetching,
	canCreate,
	canUpdate,
}: TemplateCategoriesTableProps) {
	const t = useTranslations("templates.categories");
	const tCommon = useTranslations("common");
	const format = useFormat();
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState<StatusFilter>("ALL");
	const [editing, setEditing] = useState<AdminTemplateCategory | null>(null);
	const [isFormOpen, setIsFormOpen] = useState(false);
	const [statusTarget, setStatusTarget] =
		useState<AdminTemplateCategory | null>(null);

	const items = categories.filter((category) =>
		matches(category, search, status),
	);
	const hasFilters = search !== "" || status !== "ALL";

	function openForm(category: AdminTemplateCategory | null) {
		setEditing(category);
		setIsFormOpen(true);
	}

	return (
		<Card className='gap-0 overflow-hidden py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex flex-wrap items-start justify-between gap-4'>
					<div>
						<CardTitle>{t("title")}</CardTitle>

						<CardDescription>
							{t("description")}
						</CardDescription>
					</div>

					<div className='flex items-center gap-3'>
						{isFetching ? (
							<span className='text-xs text-muted-foreground'>
								{tCommon("updating")}
							</span>
						) : null}

						{canCreate ? (
							<Button type='button' onClick={() => openForm(null)}>
								<Plus className='size-4' />
								{t("newCategory")}
							</Button>
						) : null}
					</div>
				</div>
			</CardHeader>

			<div className='flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center'>
				<div className='relative max-w-md min-w-64 flex-1 lg:min-w-80'>
					<Search className='absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />

					<Input
						value={search}
						onChange={(event) => setSearch(event.target.value)}
						maxLength={100}
						className='pl-9'
						placeholder={t("searchPlaceholder")}
					/>
				</div>

				<Select
					value={status}
					onValueChange={(value) => setStatus(value as StatusFilter)}
				>
					<SelectTrigger className='w-40' aria-label={tCommon("filterByStatus")}>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ALL'>{t("allStatuses")}</SelectItem>
						<SelectItem value='ACTIVE'>{t("active")}</SelectItem>
						<SelectItem value='INACTIVE'>{t("inactive")}</SelectItem>
					</SelectContent>
				</Select>

				{hasFilters ? (
					<Button
						type='button'
						variant='ghost'
						onClick={() => {
							setSearch("");
							setStatus("ALL");
						}}
					>
						<X className='size-4' />
						{tCommon("clearFilters")}
					</Button>
				) : null}

				<span className='text-sm text-muted-foreground lg:ml-auto'>
					{t("count", { count: items.length })}
				</span>
			</div>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-56 pl-6'>{t("category")}</TableHead>
							<TableHead className='min-w-64'>{t("descriptionColumn")}</TableHead>
							<TableHead>{t("sortOrder")}</TableHead>
							<TableHead>{t("status")}</TableHead>
							<TableHead className='min-w-40'>{t("updated")}</TableHead>
							<TableHead className='pr-6' />
						</TableRow>
					</TableHeader>

					<TableBody>
						{items.length === 0 ? (
							<TableRow>
								<TableCell
									colSpan={COLUMN_COUNT}
									className='h-32 text-center text-muted-foreground'
								>
									{t("empty")}
								</TableCell>
							</TableRow>
						) : (
							items.map((category) => (
								<TableRow key={category.id}>
									<TableCell className='pl-6'>
										<p className='font-medium'>{category.name}</p>
										<p className='mt-0.5 font-mono text-[11px] text-muted-foreground'>
											{category.slug}
										</p>
									</TableCell>

									<TableCell className='max-w-80'>
										<p className='truncate text-sm text-muted-foreground'>
											{category.description ?? "—"}
										</p>
									</TableCell>

									<TableCell>{category.sort_order}</TableCell>

									<TableCell>
										<StatusBadge
											status={category.is_active ? "active" : "suspended"}
											label={category.is_active ? t("active") : t("inactive")}
										/>
									</TableCell>

									<TableCell className='text-xs text-muted-foreground'>
										{format.dateTime(category.updated_at)}
									</TableCell>

									<TableCell className='pr-6 text-right'>
										{canUpdate ? (
											<DropdownMenu>
												<DropdownMenuTrigger asChild>
													<Button
														type='button'
														variant='ghost'
														size='icon-sm'
														aria-label={tCommon("actionsFor", { name: category.name })}
													>
														<MoreHorizontal className='size-4' />
													</Button>
												</DropdownMenuTrigger>

												<DropdownMenuContent align='end'>
													<DropdownMenuItem onSelect={() => openForm(category)}>
														{t("edit")}
													</DropdownMenuItem>

													<DropdownMenuItem
														variant={category.is_active ? "destructive" : "default"}
														onSelect={() => setStatusTarget(category)}
													>
														{category.is_active ? t("deactivate") : t("activate")}
													</DropdownMenuItem>
												</DropdownMenuContent>
											</DropdownMenu>
										) : null}
									</TableCell>
								</TableRow>
							))
						)}
					</TableBody>
				</Table>
			</div>

			<TemplateCategoryDialog
				open={isFormOpen}
				category={editing}
				onOpenChange={setIsFormOpen}
			/>

			<TemplateCategoryStatusDialog
				category={statusTarget}
				onOpenChange={(open) => {
					if (!open) {
						setStatusTarget(null);
					}
				}}
			/>
		</Card>
	);
}
