import { useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";
import { Link } from "react-router-dom";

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
import { formatDateTime } from "@/modules/billing/utils/billing-formatters";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { TablePagination } from "@/shared/components/TablePagination";

import { useAdminLoginAttempts } from "../hooks";
import type { AdminLoginAttempt, LoginAttemptResult } from "../types";
import { describeUserAgent } from "../utils/describe-user-agent";

const PAGE_SIZE = 20;

const REASON_LABELS: Record<string, string> = {
	USER_NOT_FOUND: "No account with this email",
	WRONG_PASSWORD: "Wrong password",
	ACCOUNT_LOCKED: "Account locked",
	PASSWORD_NOT_SET: "No password (Google only)",
	EMAIL_NOT_VERIFIED: "Email not verified",
	GOOGLE_EMAIL_UNVERIFIED: "Google email not verified",
	GOOGLE_EMAIL_CONFLICT: "Email used by another sign-in method",
	GOOGLE_FAILED: "Google sign-in failed",
};

const METHOD_LABELS: Record<string, string> = {
	PASSWORD: "Password",
	GOOGLE: "Google",
};

function AttemptAccount({ attempt }: { attempt: AdminLoginAttempt }) {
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
		<span className='text-sm text-muted-foreground'>Not an email</span>
	);
}

export function LoginAttemptsTable({ userId }: { userId?: string }) {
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
						<CardTitle>{forUser ? "Sign-in log" : "Sign-in attempts"}</CardTitle>

						<CardDescription>
							Password and Google sign-ins, successful or not
							{query.data ? `, since ${formatDateTime(query.data.since)}` : ""}.
							{forUser
								? " Attempts with this email before an account matched are included."
								: " Attempts on emails without an account only show here."}
						</CardDescription>
					</div>

					{query.isFetching ? (
						<span className='text-xs text-muted-foreground'>Updating…</span>
					) : null}
				</div>
			</CardHeader>

			<div className='flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center'>
				{forUser ? null : (
					<form onSubmit={handleSearch} className='flex max-w-md min-w-64 gap-2'>
						<div className='relative flex-1'>
							<Search className='absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />

							<Input
								value={draftSearch}
								onChange={(event) => setDraftSearch(event.target.value)}
								maxLength={100}
								className='pl-9'
								placeholder='Search email or IP...'
							/>
						</div>

						<Button type='submit' variant='outline'>
							Search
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
					<SelectTrigger className='w-40' aria-label='Filter by result'>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ALL'>All results</SelectItem>
						<SelectItem value='SUCCESS'>Succeeded</SelectItem>
						<SelectItem value='FAILED'>Failed</SelectItem>
					</SelectContent>
				</Select>

				{hasFilters ? (
					<Button type='button' variant='ghost' onClick={clearFilters}>
						<X className='size-4' />
						Clear filters
					</Button>
				) : null}

				{query.data ? (
					<span className='text-sm text-muted-foreground lg:ml-auto'>
						{query.data.total} {query.data.total === 1 ? "attempt" : "attempts"}
					</span>
				) : null}
			</div>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-40 pl-6'>Time</TableHead>
							{forUser ? null : (
								<TableHead className='min-w-56'>Account</TableHead>
							)}
							<TableHead className='min-w-48'>Result</TableHead>
							<TableHead className='min-w-24'>Method</TableHead>
							<TableHead className='min-w-32'>IP address</TableHead>
							<TableHead className='min-w-40 pr-6'>Device</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						{query.isPending ? (
							<TableRow>
								<TableCell colSpan={columnCount} className='h-32 text-center text-muted-foreground'>
									Loading sign-in attempts…
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell colSpan={columnCount} className='h-32 text-center text-rose-600'>
									{query.error instanceof Error
										? query.error.message
										: "Unable to load sign-in attempts"}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell colSpan={columnCount} className='h-32 text-center text-muted-foreground'>
									No sign-in attempts in this period.
								</TableCell>
							</TableRow>
						) : (
							items.map((attempt) => (
								<TableRow key={attempt.id}>
									<TableCell className='pl-6 text-xs text-muted-foreground'>
										{formatDateTime(attempt.createdAt)}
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
												label={attempt.result === "SUCCESS" ? "Succeeded" : "Failed"}
											/>
											{attempt.reason ? (
												<span className='text-xs text-muted-foreground'>
													{REASON_LABELS[attempt.reason] ?? attempt.reason}
												</span>
											) : null}
										</div>
									</TableCell>

									<TableCell className='text-sm'>
										{METHOD_LABELS[attempt.method] ?? attempt.method}
									</TableCell>

									<TableCell className='font-mono text-xs'>
										{attempt.ipAddress ?? (
											<span className='font-sans text-muted-foreground'>Unknown</span>
										)}
									</TableCell>

									<TableCell className='pr-6 text-sm' title={attempt.userAgent ?? undefined}>
										{describeUserAgent(attempt.userAgent)}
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
