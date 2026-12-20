import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { useTranslations } from "use-intl";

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
import { codeLabel } from "@/i18n/code-label";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";

import { useAdminBillingPaymentOrders } from "../hooks/useAdminBillingPaymentOrders";
import type {
	BillingProvider,
	PaymentOrderStatus,
} from "../types/billing.types";
import { BILLING_INTERVALS } from "../utils/billing-codes";
import { formatProvider } from "../utils/billing-formatters";
import { TablePagination } from "@/shared/components/TablePagination";
import { BillingStatusBadge } from "./BillingStatusBadge";

const PAGE_SIZE = 10;

const ORDER_STATUSES = [
	"PENDING",
	"PAID",
	"FAILED",
	"EXPIRED",
	"CANCELED",
] as const satisfies readonly PaymentOrderStatus[];

export function BillingPaymentOrdersTable() {
	const t = useTranslations("billing.orders");
	const tBilling = useTranslations("billing");
	const tCommon = useTranslations("common");
	const format = useFormat();
	const errorText = useApiErrorMessage();
	const [page, setPage] = useState(1);
	const [draftSearch, setDraftSearch] = useState("");
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState<PaymentOrderStatus | "ALL">("ALL");
	const [provider, setProvider] = useState<BillingProvider | "ALL">("ALL");

	const query = useAdminBillingPaymentOrders({
		page,
		limit: PAGE_SIZE,
		search: search || undefined,
		status: status === "ALL" ? undefined : status,
		provider: provider === "ALL" ? undefined : provider,
	});

	function handleSearch(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setPage(1);
		setSearch(draftSearch.trim());
	}

	const items = query.data?.items ?? [];

	return (
		<Card className='gap-0 overflow-hidden py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex items-start justify-between gap-4'>
					<div>
						<CardTitle>{t("title")}</CardTitle>
						<CardDescription>{t("description")}</CardDescription>
					</div>

					{query.isFetching ? (
						<span className='text-xs text-muted-foreground'>
							{tCommon("updating")}
						</span>
					) : null}
				</div>
			</CardHeader>

			<div className='flex flex-col gap-3 border-b p-4 xl:flex-row'>
				<form
					onSubmit={handleSearch}
					className='flex min-w-64 flex-1 gap-2'
				>
					<div className='relative flex-1'>
						<Search className='absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />

						<Input
							value={draftSearch}
							onChange={(event) =>
								setDraftSearch(event.target.value)
							}
							className='pl-9'
							placeholder={t("searchPlaceholder")}
						/>
					</div>

					<Button type='submit' variant='outline'>
						{tCommon("search")}
					</Button>
				</form>

				<div className='flex flex-wrap gap-2'>
					<Select
						value={status}
						onValueChange={(value) => {
							setStatus(value as PaymentOrderStatus | "ALL");
							setPage(1);
						}}
					>
						<SelectTrigger className='w-44'>
							<SelectValue placeholder={tBilling("filters.status")} />
						</SelectTrigger>

						<SelectContent>
							<SelectItem value='ALL'>
								{tBilling("filters.allStatuses")}
							</SelectItem>
							{ORDER_STATUSES.map((value) => (
								<SelectItem key={value} value={value}>
									{tBilling(`statusFilter.${value}`)}
								</SelectItem>
							))}
						</SelectContent>
					</Select>

					<Select
						value={provider}
						onValueChange={(value) => {
							setProvider(value as BillingProvider | "ALL");
							setPage(1);
						}}
					>
						<SelectTrigger className='w-40'>
							<SelectValue placeholder={tBilling("filters.provider")} />
						</SelectTrigger>

						<SelectContent>
							<SelectItem value='ALL'>
								{tBilling("filters.allProviders")}
							</SelectItem>
							<SelectItem value='STRIPE'>Stripe</SelectItem>
						</SelectContent>
					</Select>
				</div>
			</div>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-72 pl-6'>
								{t("columns.order")}
							</TableHead>
							<TableHead className='min-w-52'>
								{tBilling("columns.workspace")}
							</TableHead>
							<TableHead className='min-w-44'>
								{tBilling("columns.plan")}
							</TableHead>
							<TableHead className='min-w-32'>
								{tBilling("columns.amount")}
							</TableHead>
							<TableHead>{tBilling("columns.status")}</TableHead>
							<TableHead>{tBilling("columns.provider")}</TableHead>
							<TableHead className='min-w-52'>
								{t("columns.timeline")}
							</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						{query.isPending ? (
							<TableRow>
								<TableCell
									colSpan={7}
									className='h-32 text-center text-muted-foreground'
								>
									{t("loading")}
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell
									colSpan={7}
									className='h-32 text-center text-rose-600'
								>
									{errorText(query.error, t("loadFailed"))}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell
									colSpan={7}
									className='h-32 text-center text-muted-foreground'
								>
									{t("empty")}
								</TableCell>
							</TableRow>
						) : (
							items.map((order) => (
								<TableRow key={order.id}>
									<TableCell className='pl-6'>
										<p className='break-all font-mono text-xs font-medium'>
											{order.orderCode}
										</p>

										<p className='mt-1 font-mono text-[11px] text-muted-foreground'>
											{order.id}
										</p>
									</TableCell>

									<TableCell>
										<p className='font-medium'>
											{order.workspace.name}
										</p>

										<p className='mt-0.5 text-xs text-muted-foreground'>
											{order.workspace.slug}
										</p>
									</TableCell>

									<TableCell>
										<p className='font-medium'>
											{order.plan.name}
										</p>

										<p className='mt-0.5 text-xs text-muted-foreground'>
											{codeLabel(
												BILLING_INTERVALS,
												order.planPrice.billingInterval,
												(known) =>
													tBilling(`intervalCode.${known}`),
											)}
										</p>
									</TableCell>

									<TableCell>
										<p className='font-medium'>
											{format.currency(
												order.amount,
												order.currency,
											)}
										</p>

										{order.planPrice.amount !==
										order.amount ? (
											<p className='mt-0.5 text-xs text-muted-foreground'>
												{t("planPrice", {
													price: format.currency(
														order.planPrice.amount,
														order.planPrice.currency,
													),
												})}
											</p>
										) : null}
									</TableCell>

									<TableCell>
										<BillingStatusBadge
											status={order.status}
										/>
									</TableCell>

									<TableCell>
										<span className='text-sm'>
											{formatProvider(order.provider)}
										</span>
									</TableCell>

									<TableCell>
										<div className='space-y-1 text-xs'>
											<p>
												<span className='text-muted-foreground'>
													{t("created")}{" "}
												</span>
												{format.dateTime(
													order.createdAt,
												)}
											</p>

											{order.paidAt ? (
												<p>
													<span className='text-muted-foreground'>
														{t("paid")}{" "}
													</span>
													{format.dateTime(
														order.paidAt,
													)}
												</p>
											) : null}

											{!order.paidAt &&
											order.expiresAt ? (
												<p>
													<span className='text-muted-foreground'>
														{order.status ===
														"EXPIRED"
															? t("expired")
															: t("expires")}{" "}
													</span>
													{format.dateTime(
														order.expiresAt,
													)}
												</p>
											) : null}
										</div>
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
