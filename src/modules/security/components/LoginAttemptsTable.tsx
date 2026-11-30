import { useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";
import { Link } from "react-router-dom";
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
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { TablePagination } from "@/shared/components/TablePagination";

import { useAdminLoginAttempts } from "../hooks";
import type { AdminLoginAttempt, LoginAttemptResult } from "../types";
import { useSecurityLabels } from "../utils/use-security-labels";

const PAGE_SIZE = 20;

function AttemptAccount({ attempt }: { attempt: AdminLoginAttempt }) {
	const t = useTranslations("security.signIns");

	if (attempt.user) {
		return (
			<>
				<Link
					to={`/security/users/${attempt.user.id}`}
					className='text-sm underline-offset-4 hover:underline'
				>
					{attempt.user.username}
				</Link>
				<p className='mt-0.5 font-mono text-[11px] text-muted-foreground'>
					{attempt.user.email}
				</p>
			</>
		);
	}

	return attempt.attemptedEmail ? (
		<span className='font-mono text-xs'>{attempt.attemptedEmail}</span>
	) : (
		<span className='text-sm text-muted-foreground'>{t("notAnEmail")}</span>
	);
}

export function LoginAttemptsTable({ userId }: { userId?: string }) {
	const t = useTranslations("security");
	const tCommon = useTranslations("common");
	const format = useFormat();
	const errorText = useApiErrorMessage();
	const labels = useSecurityLabels();
	const forUser = userId !== undefined;
	const columnCount = forUser ? 5 : 6;
	const [page, setPage] = useState(1);
	const [draftSearch, setDraftSearch] = useState("");
	const [search, setSearch] = useState("");
	const [result, setResult] = useState<LoginAttemptResult | "ALL">("ALL");

	const query = useAdminLoginAttempts({
		userId,
		page,
		limit: PAGE_SIZE,
		search: search || undefined,
		result: result === "ALL" ? undefined : result,
	});

	const hasFilters = search !== "" || result !== "ALL";

	function handleSearch(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setPage(1);
		setSearch(draftSearch.trim());
	}

	function clearFilters() {
		setDraftSearch("");
		setSearch("");
		setResult("ALL");
		setPage(1);
	}

	const items = query.data?.items ?? [];

	return (
		<Card className='gap-0 overflow-hidden py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex items-start justify-between gap-4'>
					<div>
						<CardTitle>{forUser ? t("signIns.userTitle") : t("signIns.title")}</CardTitle>

						<CardDescription>
							{query.data
								? t("signIns.descriptionSince", {
										date: format.dateTime(query.data.since),
									})
								: t("signIns.description")}{" "}
							{forUser ? t("signIns.userNote") : t("signIns.allNote")}
						</CardDescription>
					</div>

					{query.isFetching ? (
						<span className='text-xs text-muted-foreground'>{tCommon("updating")}</span>
					) : null}
				</div>
			</CardHeader>

			<div className='flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center'>
				{forUser ? null : (
					<form onSubmit={handleSearch} className='flex max-w-md min-w-64 gap-2 lg:min-w-80'>
						<div className='relative flex-1'>
							<Search className='absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />

							<Input
								value={draftSearch}
								onChange={(event) => setDraftSearch(event.target.value)}
								maxLength={100}
								className='pl-9'
								placeholder={t("signIns.searchPlaceholder")}
							/>
						</div>

						<Button type='submit' variant='outline'>
							{tCommon("search")}
						</Button>
					</form>
				)}

				<Select
					value={result}
					onValueChange={(value) => {
						setResult(value as LoginAttemptResult | "ALL");
						setPage(1);
					}}
				>
					<SelectTrigger className='w-40' aria-label={t("signIns.filterByResult")}>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ALL'>{t("signIns.allResults")}</SelectItem>
						<SelectItem value='SUCCESS'>{t("signIns.succeeded")}</SelectItem>
						<SelectItem value='FAILED'>{t("signIns.failed")}</SelectItem>
					</SelectContent>
				</Select>

				{hasFilters ? (
					<Button type='button' variant='ghost' onClick={clearFilters}>
						<X className='size-4' />
						{tCommon("clearFilters")}
					</Button>
				) : null}

				{query.data ? (
					<span className='text-sm text-muted-foreground lg:ml-auto'>
						{t("signIns.count", { count: query.data.total })}
					</span>
				) : null}
			</div>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-40 pl-6'>{t("columns.time")}</TableHead>
							{forUser ? null : (
								<TableHead className='min-w-56'>{t("columns.account")}</TableHead>
							)}
							<TableHead className='min-w-48'>{t("columns.result")}</TableHead>
							<TableHead className='min-w-24'>{t("columns.method")}</TableHead>
							<TableHead className='min-w-32'>{t("columns.ipAddress")}</TableHead>
							<TableHead className='min-w-40 pr-6'>{t("columns.device")}</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						{query.isPending ? (
							<TableRow>
								<TableCell colSpan={columnCount} className='h-32 text-center text-muted-foreground'>
									{t("signIns.loading")}
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell colSpan={columnCount} className='h-32 text-center text-rose-600'>
									{errorText(query.error, t("signIns.loadError"))}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell colSpan={columnCount} className='h-32 text-center text-muted-foreground'>
									{t("signIns.empty")}
								</TableCell>
							</TableRow>
						) : (
							items.map((attempt) => (
								<TableRow key={attempt.id}>
									<TableCell className='pl-6 text-xs text-muted-foreground'>
										{format.dateTime(attempt.createdAt)}
									</TableCell>

									{forUser ? null : (
										<TableCell>
											<AttemptAccount attempt={attempt} />
										</TableCell>
									)}

									<TableCell>
										<div className='flex flex-col items-start gap-1'>
											<StatusBadge
												status={attempt.result === "SUCCESS" ? "active" : "failed"}
												label={
													attempt.result === "SUCCESS"
														? t("signIns.succeeded")
														: t("signIns.failed")
												}
											/>
											{attempt.reason ? (
												<span className='text-xs text-muted-foreground'>
													{labels.loginReason(attempt.reason)}
												</span>
											) : null}
										</div>
									</TableCell>

									<TableCell className='text-sm'>
										{labels.loginMethod(attempt.method)}
									</TableCell>

									<TableCell className='font-mono text-xs'>
										{attempt.ipAddress ?? (
											<span className='font-sans text-muted-foreground'>{t("unknown")}</span>
										)}
									</TableCell>

									<TableCell className='pr-6 text-sm' title={attempt.userAgent ?? undefined}>
										{labels.userAgent(attempt.userAgent)}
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
