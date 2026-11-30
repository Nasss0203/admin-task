import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";

interface TablePaginationProps {
	page: number;
	limit: number;
	total: number;
	totalPages: number;
	isFetching?: boolean;
	onPageChange: (page: number) => void;
}

type PageItem = number | "ellipsis-start" | "ellipsis-end";

const SHOW_ALL_PAGES_UP_TO = 7;

function getPageItems(page: number, totalPages: number): PageItem[] {
	if (totalPages <= SHOW_ALL_PAGES_UP_TO) {
		return Array.from({ length: totalPages }, (_, index) => index + 1);
	}

	const start = Math.max(2, Math.min(page - 1, totalPages - 3));
	const end = Math.min(totalPages - 1, Math.max(page + 1, 4));

	const middle = Array.from(
		{ length: end - start + 1 },
		(_, index) => start + index,
	);

	return [
		1,
		...(start > 2 ? (["ellipsis-start"] as const) : []),
		...middle,
		...(end < totalPages - 1 ? (["ellipsis-end"] as const) : []),
		totalPages,
	];
}

export function TablePagination({
	page,
	limit,
	total,
	totalPages,
	isFetching = false,
	onPageChange,
}: TablePaginationProps) {
	const t = useTranslations("pagination");
	const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;

	const lastItem = Math.min(page * limit, total);

	return (
		<div className='flex flex-col gap-3 border-t px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between'>
			<span>
				{t("summary", { first: firstItem, last: lastItem, total })}
			</span>

			<nav aria-label={t("label")} className='flex items-center gap-1'>
				<Button
					variant='outline'
					size='sm'
					disabled={page <= 1 || isFetching}
					onClick={() => onPageChange(page - 1)}
				>
					<ChevronLeft />
					{t("previous")}
				</Button>

				{getPageItems(page, totalPages).map((item) =>
					typeof item === "number" ? (
						<Button
							key={item}
							variant={item === page ? "default" : "ghost"}
							size='icon-sm'
							aria-label={t("page", { page: item })}
							aria-current={item === page ? "page" : undefined}
							disabled={isFetching && item !== page}
							onClick={() => {
								if (item !== page) onPageChange(item);
							}}
						>
							{item}
						</Button>
					) : (
						<span key={item} className='px-1' aria-hidden='true'>
							…
						</span>
					),
				)}

				<Button
					variant='outline'
					size='sm'
					disabled={
						totalPages === 0 || page >= totalPages || isFetching
					}
					onClick={() => onPageChange(page + 1)}
				>
					{t("next")}
					<ChevronRight />
				</Button>
			</nav>
		</div>
	);
}
