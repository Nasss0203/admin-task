import { useState, type FormEvent } from "react";
import { Heart, Search, Star, X } from "lucide-react";
import { useTranslations } from "use-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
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
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { TablePagination } from "@/shared/components/TablePagination";

import { useAdminMarketplaceTemplates } from "../hooks";
import type {
	AdminMarketplaceTemplate,
	AdminTemplateCategory,
	AdminTemplateOfferFilter,
	AdminTemplateStatusFilter,
} from "../types";

const PAGE_SIZE = 10;

const COLUMN_COUNT = 9;

const ALL_CATEGORIES = "ALL";

function TemplateCover({ template }: { template: AdminMarketplaceTemplate["template"] }) {
	if (template.coverUrl) {
		return (
			<img
				src={template.coverUrl}
				alt=''
				className='size-10 shrink-0 rounded-lg border object-cover'
			/>
		);
	}

	return (
		<div className='grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-xs font-semibold text-primary'>
			{template.name.slice(0, 2).toUpperCase()}
		</div>
	);
}

interface MarketplaceTemplatesTableProps {
	categories: AdminTemplateCategory[];
}

export function MarketplaceTemplatesTable({
	categories,
}: MarketplaceTemplatesTableProps) {
	const t = useTranslations("templates");
	const tCommon = useTranslations("common");
	const format = useFormat();
	const errorText = useApiErrorMessage();
	const [page, setPage] = useState(1);
	const [draftSearch, setDraftSearch] = useState("");
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState<AdminTemplateStatusFilter>("ALL");
	const [offerType, setOfferType] = useState<AdminTemplateOfferFilter>("ALL");
	const [categoryId, setCategoryId] = useState(ALL_CATEGORIES);

	const query = useAdminMarketplaceTemplates({
		page,
		limit: PAGE_SIZE,
		search: search || undefined,
		status,
		offerType,
		categoryId: categoryId === ALL_CATEGORIES ? undefined : categoryId,
	});

	const hasFilters =
		search !== "" ||
		status !== "ALL" ||
		offerType !== "ALL" ||
		categoryId !== ALL_CATEGORIES;

	function handleSearch(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setPage(1);
		setSearch(draftSearch.trim());
	}

	function clearFilters() {
		setDraftSearch("");
		setSearch("");
		setStatus("ALL");
		setOfferType("ALL");
		setCategoryId(ALL_CATEGORIES);
		setPage(1);
	}

	const items = query.data?.items ?? [];

	return (
		<Card className='gap-0 overflow-hidden py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex items-start justify-between gap-4'>
					<div>
						<CardTitle>{t("table.title")}</CardTitle>

						<CardDescription>
							{t("table.description")}
						</CardDescription>
					</div>

					{query.isFetching ? (
						<span className='text-xs text-muted-foreground'>{tCommon("updating")}</span>
					) : null}
				</div>
			</CardHeader>

			<div className='flex flex-col gap-3 border-b p-4 lg:flex-row lg:flex-wrap lg:items-center'>
				<form onSubmit={handleSearch} className='flex max-w-md min-w-64 gap-2 lg:min-w-80'>
					<div className='relative flex-1'>
						<Search className='absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />

						<Input
							value={draftSearch}
							onChange={(event) => setDraftSearch(event.target.value)}
							maxLength={100}
							className='pl-9'
							placeholder={t("table.searchPlaceholder")}
						/>
					</div>

					<Button type='submit' variant='outline'>
						{tCommon("search")}
					</Button>
				</form>

				<Select
					value={status}
					onValueChange={(value) => {
						setStatus(value as AdminTemplateStatusFilter);
						setPage(1);
					}}
				>
					<SelectTrigger className='w-36' aria-label={tCommon("filterByStatus")}>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ALL'>{t("table.allStatuses")}</SelectItem>
						<SelectItem value='PUBLISHED'>{t("status.PUBLISHED")}</SelectItem>
						<SelectItem value='DRAFT'>{t("status.DRAFT")}</SelectItem>
					</SelectContent>
				</Select>

				<Select
					value={offerType}
					onValueChange={(value) => {
						setOfferType(value as AdminTemplateOfferFilter);
						setPage(1);
					}}
				>
					<SelectTrigger className='w-32' aria-label={t("table.filterByPrice")}>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ALL'>{t("table.allPrices")}</SelectItem>
						<SelectItem value='FREE'>{t("offer.FREE")}</SelectItem>
						<SelectItem value='PAID'>{t("offer.PAID")}</SelectItem>
					</SelectContent>
				</Select>

				{categories.length > 0 ? (
					<Select
						value={categoryId}
						onValueChange={(value) => {
							setCategoryId(value);
							setPage(1);
						}}
					>
						<SelectTrigger className='w-44' aria-label={t("table.filterByCategory")}>
							<SelectValue />
						</SelectTrigger>

						<SelectContent>
							<SelectItem value={ALL_CATEGORIES}>{t("table.allCategories")}</SelectItem>
							{categories.map((category) => (
								<SelectItem key={category.id} value={category.id}>
									{category.name}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				) : null}

				{hasFilters ? (
					<Button type='button' variant='ghost' onClick={clearFilters}>
						<X className='size-4' />
						{tCommon("clearFilters")}
					</Button>
				) : null}

				{query.data ? (
					<span className='text-sm text-muted-foreground lg:ml-auto'>
						{t("table.count", { count: query.data.total })}
					</span>
				) : null}
			</div>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-64 pl-6'>{t("table.template")}</TableHead>
							<TableHead className='min-w-48'>{t("table.creator")}</TableHead>
							<TableHead className='min-w-36'>{t("table.workspace")}</TableHead>
							<TableHead className='min-w-40'>{t("table.categories")}</TableHead>
							<TableHead>{t("table.status")}</TableHead>
							<TableHead className='text-right'>{t("table.price")}</TableHead>
							<TableHead className='min-w-32'>{t("table.engagement")}</TableHead>
							<TableHead className='min-w-32 text-right'>{t("table.sales")}</TableHead>
							<TableHead className='min-w-40 pr-6'>{t("table.published")}</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						{query.isPending ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-muted-foreground'>
									{t("table.loading")}
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-rose-600'>
									{errorText(query.error, t("table.loadError"))}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-muted-foreground'>
									{t("table.empty")}
								</TableCell>
							</TableRow>
						) : (
							items.map((item) => (
								<TableRow key={item.listingId}>
									<TableCell className='pl-6'>
										<div className='flex items-center gap-3'>
											<TemplateCover template={item.template} />
											<p className='max-w-56 truncate font-medium' title={item.template.name}>
												{item.template.name}
											</p>
										</div>
									</TableCell>

									<TableCell>
										<p className='text-sm'>{item.creator.username}</p>
										<p className='mt-0.5 font-mono text-[11px] text-muted-foreground'>
											{item.creator.email}
										</p>
									</TableCell>

									<TableCell className='text-sm'>{item.workspace.name}</TableCell>

									<TableCell>
										{item.categories.length > 0 ? (
											<div className='flex flex-wrap gap-1'>
												{item.categories.map((category) => (
													<Badge key={category.id} variant='secondary' className='font-normal'>
														{category.name}
													</Badge>
												))}
											</div>
										) : (
											<span className='text-muted-foreground'>—</span>
										)}
									</TableCell>

									<TableCell>
										{item.status === "PUBLISHED" ? (
											<StatusBadge status='active' label={t("status.PUBLISHED")} />
										) : (
											<StatusBadge status='suspended' label={t("status.DRAFT")} />
										)}
									</TableCell>

									<TableCell className='text-right text-sm whitespace-nowrap'>
										{item.offerType === "FREE"
											? t("offer.FREE")
											: format.currency(item.priceAmount, item.currency)}
									</TableCell>

									<TableCell className='text-sm whitespace-nowrap'>
										<span className='inline-flex items-center gap-1' title={t("table.likes")}>
											<Heart className='size-3.5 text-rose-500' />
											{format.number(item.stats.likes)}
										</span>
										<span className='ml-3 inline-flex items-center gap-1' title={t("table.reviews")}>
											<Star className='size-3.5 text-amber-500' />
											{item.stats.averageRating === null
												? "—"
												: format.fixed(item.stats.averageRating, 1)}
											<span className='text-muted-foreground'>
												({format.number(item.stats.reviews)})
											</span>
										</span>
									</TableCell>

									<TableCell className='text-right whitespace-nowrap'>
										<p className='text-sm'>
											{format.currency(item.stats.grossSales, item.currency)}
										</p>
										<p className='mt-0.5 text-xs text-muted-foreground'>
											{t("table.purchases", { count: item.stats.paidPurchases })}
										</p>
									</TableCell>

									<TableCell className='pr-6 text-xs text-muted-foreground'>
										{format.dateTime(item.publishedAt)}
									</TableCell>
								</TableRow>
							))
						)}
					</TableBody>
				</Table>
			</div>

			<TablePagination
				page={query.data?.page ?? page}
				limit={query.data?.limit ?? PAGE_SIZE}
				total={query.data?.total ?? 0}
				totalPages={query.data?.totalPages ?? 0}
				isFetching={query.isFetching}
				onPageChange={setPage}
			/>
		</Card>
	);
}
