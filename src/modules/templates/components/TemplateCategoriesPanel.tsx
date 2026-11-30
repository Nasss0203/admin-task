import { FolderCheck, FolderClosed, Folders } from "lucide-react";
import { useTranslations } from "use-intl";

import { Card, CardContent } from "@/components/ui/card";
import { useFormat } from "@/i18n/use-format";

import type { AdminTemplateCategory } from "../types";
import { TemplateCategoriesTable } from "./TemplateCategoriesTable";

interface TemplateCategoriesPanelProps {
	categories: AdminTemplateCategory[];
	isFetching: boolean;
	canCreate: boolean;
	canUpdate: boolean;
}

export function TemplateCategoriesPanel({
	categories,
	isFetching,
	canCreate,
	canUpdate,
}: TemplateCategoriesPanelProps) {
	const t = useTranslations("templates.categories.cards");
	const format = useFormat();
	const activeCount = categories.filter((category) => category.is_active).length;

	const cards = [
		{ label: t("categories"), value: categories.length, icon: Folders, color: "bg-blue-50 text-blue-600" },
		{ label: t("active"), value: activeCount, icon: FolderCheck, color: "bg-emerald-50 text-emerald-600" },
		{ label: t("inactive"), value: categories.length - activeCount, icon: FolderClosed, color: "bg-slate-100 text-slate-600" },
	];

	return (
		<div className='space-y-6'>
			<div className='grid gap-4 sm:grid-cols-3'>
				{cards.map(({ label, value, icon: Icon, color }) => (
					<Card key={label} className='py-0 shadow-none'>
						<CardContent className='flex items-center gap-4 p-5'>
							<div
								className={`grid size-10 place-items-center rounded-xl ${color}`}
							>
								<Icon className='size-[18px]' />
							</div>

							<div>
								<p className='text-xs text-muted-foreground'>{label}</p>
								<p className='mt-1 text-xl font-semibold'>
									{format.number(value)}
								</p>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			<TemplateCategoriesTable
				categories={categories}
				isFetching={isFetching}
				canCreate={canCreate}
				canUpdate={canUpdate}
			/>
		</div>
	);
}
