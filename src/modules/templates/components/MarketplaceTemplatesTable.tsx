import { useState, type FormEvent } from "react";
import { Heart, Search, Star, X } from "lucide-react";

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
import {
	formatCurrency,
	formatDateTime,
	formatNumber,
} from "@/modules/billing/utils/billing-formatters";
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
						<CardTitle>Marketplace templates</CardTitle>

						<CardDescription>
							Templates creators listed on the marketplace, with engagement and sales.
						</CardDescription>
					</div>

					{query.isFetching ? (
						<span className='text-xs text-muted-foreground'>Updating…</span>
					) : null}
				</div>
			</CardHeader>

			<div className='flex flex-col gap-3 border-b p-4 lg:flex-row lg:flex-wrap lg:items-center'>
				<form onSubmit={handleSearch} className='flex max-w-md min-w-64 gap-2'>
					<div className='relative flex-1'>
						<Search className='absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />

						<Input
							value={draftSearch}
							onChange={(event) => setDraftSearch(event.target.value)}
							maxLength={100}
							className='pl-9'
							placeholder='Search template or creator...'
						/>
					</div>

					<Button type='submit' variant='outline'>
						Search
					</Button>
				</form>

				<Select
					value={status}
					onValueChange={(value) => {
						setStatus(value as AdminTemplateStatusFilter);
						setPage(1);
					}}
				>
					<SelectTrigger className='w-36' aria-label='Filter by status'>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ALL'>All statuses</SelectItem>
						<SelectItem value='PUBLISHED'>Published</SelectItem>
						<SelectItem value='DRAFT'>Draft</SelectItem>
					</SelectContent>
				</Select>

				<Select
					value={offerType}
					onValueChange={(value) => {
						setOfferType(value as AdminTemplateOfferFilter);
						setPage(1);
					}}
				>
					<SelectTrigger className='w-32' aria-label='Filter by price'>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ALL'>All prices</SelectItem>
						<SelectItem value='FREE'>Free</SelectItem>
						<SelectItem value='PAID'>Paid</SelectItem>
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
						<SelectTrigger className='w-44' aria-label='Filter by category'>
							<SelectValue />
						</SelectTrigger>

						<SelectContent>
							<SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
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
						Clear filters
					</Button>
				) : null}

				{query.data ? (
					<span className='text-sm text-muted-foreground lg:ml-auto'>
						{query.data.total} {query.data.total === 1 ? "template" : "templates"}
					</span>
				) : null}
			</div>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-64 pl-6'>Template</TableHead>
							<TableHead className='min-w-48'>Creator</TableHead>
							<TableHead className='min-w-36'>Workspace</TableHead>
							<TableHead className='min-w-40'>Categories</TableHead>
							<TableHead>Status</TableHead>
							<TableHead className='text-right'>Price</TableHead>
							<TableHead className='min-w-32'>Engagement</TableHead>
							<TableHead className='min-w-32 text-right'>Sales</TableHead>
							<TableHead className='min-w-40 pr-6'>Published</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						{query.isPending ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-muted-foreground'>
									Loading templates…
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-rose-600'>
									{query.error instanceof Error
										? query.error.message
										: "Unable to load templates"}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-muted-foreground'>
									No templates found.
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
											<StatusBadge status='active' label='Published' />
										) : (
											<StatusBadge status='suspended' label='Draft' />
										)}
									</TableCell>

									<TableCell className='text-right text-sm whitespace-nowrap'>
										{item.offerType === "FREE"
											? "Free"
											: formatCurrency(item.priceAmount, item.currency)}
									</TableCell>

									<TableCell className='text-sm whitespace-nowrap'>
										<span className='inline-flex items-center gap-1' title='Likes'>
											<Heart className='size-3.5 text-rose-500' />
											{formatNumber(item.stats.likes)}
										</span>
										<span className='ml-3 inline-flex items-center gap-1' title='Reviews'>
											<Star className='size-3.5 text-amber-500' />
											{item.stats.averageRating === null
												? "—"
												: item.stats.averageRating.toFixed(1)}
											<span className='text-muted-foreground'>
												({formatNumber(item.stats.reviews)})
											</span>
										</span>
									</TableCell>

									<TableCell className='text-right whitespace-nowrap'>
										<p className='text-sm'>
											{formatCurrency(item.stats.grossSales, item.currency)}
										</p>
										<p className='mt-0.5 text-xs text-muted-foreground'>
											{formatNumber(item.stats.paidPurchases)}{" "}
											{item.stats.paidPurchases === 1 ? "purchase" : "purchases"}
										</p>
									</TableCell>

									<TableCell className='pr-6 text-xs text-muted-foreground'>
										{formatDateTime(item.publishedAt)}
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
