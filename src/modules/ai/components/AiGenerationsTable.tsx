import { useState } from "react";
import { X } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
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
	formatDateTime,
	formatNumber,
} from "@/modules/billing/utils/billing-formatters";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { TablePagination } from "@/shared/components/TablePagination";

import { useAdminAiGenerations } from "../hooks";
import {
	AI_GENERATION_STATUSES,
	type AiGenerationStatus,
	type AiPeriodDays,
} from "../types";
import {
	describeCapability,
	describeGenerationStatus,
	generationBadgeStatus,
} from "../utils/ai-labels";

const PAGE_SIZE = 20;

const COLUMN_COUNT = 7;

export function AiGenerationsTable({
	days,
	capabilities,
}: {
	days: AiPeriodDays;
	capabilities: string[];
}) {
	const [page, setPage] = useState(1);
	const [status, setStatus] = useState<AiGenerationStatus | "ALL">("ALL");
	const [capability, setCapability] = useState("ALL");

	const query = useAdminAiGenerations({
		days,
		page,
		limit: PAGE_SIZE,
		status: status === "ALL" ? undefined : status,
		capability: capability === "ALL" ? undefined : capability,
	});

	const hasFilters = status !== "ALL" || capability !== "ALL";
	const items = query.data?.items ?? [];

	function clearFilters() {
		setStatus("ALL");
		setCapability("ALL");
		setPage(1);
	}

	return (
		<Card className='gap-0 overflow-hidden py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<div className='flex items-start justify-between gap-4'>
					<div>
						<CardTitle>AI requests</CardTitle>
						<CardDescription>
							One row per generation. Prompts and AI answers are never shown here.
						</CardDescription>
					</div>

					{query.isFetching ? (
						<span className='text-xs text-muted-foreground'>Updating…</span>
					) : null}
				</div>
			</CardHeader>

			<div className='flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center'>
				<Select
					value={status}
					onValueChange={(value) => {
						setStatus(value as AiGenerationStatus | "ALL");
						setPage(1);
					}}
				>
					<SelectTrigger className='w-40' aria-label='Filter by status'>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ALL'>All statuses</SelectItem>
						{AI_GENERATION_STATUSES.map((value) => (
							<SelectItem key={value} value={value}>
								{describeGenerationStatus(value)}
							</SelectItem>
						))}
					</SelectContent>
				</Select>

				<Select
					value={capability}
					onValueChange={(value) => {
						setCapability(value);
						setPage(1);
					}}
				>
					<SelectTrigger className='w-48' aria-label='Filter by feature'>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value='ALL'>All features</SelectItem>
						{capabilities.map((value) => (
							<SelectItem key={value} value={value}>
								{describeCapability(value)}
							</SelectItem>
						))}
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
						{formatNumber(query.data.total)}{" "}
						{query.data.total === 1 ? "request" : "requests"}
					</span>
				) : null}
			</div>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-40 pl-6'>Time</TableHead>
							<TableHead className='min-w-36'>Feature</TableHead>
							<TableHead className='min-w-48'>Status</TableHead>
							<TableHead className='min-w-40'>Workspace</TableHead>
							<TableHead className='min-w-48'>User</TableHead>
							<TableHead className='min-w-36'>Model</TableHead>
							<TableHead className='min-w-20 pr-6 text-right'>Tokens</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						{query.isPending ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-muted-foreground'>
									Loading AI requests…
								</TableCell>
							</TableRow>
						) : query.isError ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-rose-600'>
									{query.error instanceof Error
										? query.error.message
										: "Unable to load AI requests"}
								</TableCell>
							</TableRow>
						) : items.length === 0 ? (
							<TableRow>
								<TableCell colSpan={COLUMN_COUNT} className='h-32 text-center text-muted-foreground'>
									No AI requests in this period.
								</TableCell>
							</TableRow>
						) : (
							items.map((generation) => (
								<TableRow key={generation.id}>
									<TableCell className='pl-6 text-xs text-muted-foreground'>
										{formatDateTime(generation.createdAt)}
									</TableCell>

									<TableCell className='text-sm'>
										{describeCapability(generation.capability)}
									</TableCell>

									<TableCell>
										<div className='flex max-w-72 flex-col items-start gap-1'>
											<StatusBadge
												status={generationBadgeStatus(generation.status)}
												label={describeGenerationStatus(generation.status)}
											/>
											{generation.errorCode ? (
												<span className='font-mono text-[11px] text-rose-600'>
													{generation.errorCode}
												</span>
											) : null}
											{generation.errorMessage ? (
												<span
													className='line-clamp-2 text-xs text-muted-foreground'
													title={generation.errorMessage}
												>
													{generation.errorMessage}
												</span>
											) : null}
										</div>
									</TableCell>

									<TableCell className='text-sm'>
										{generation.workspace ? (
											<Link
												to={`/workspaces/${generation.workspace.id}`}
												className='underline-offset-4 hover:underline'
											>
												{generation.workspace.name ?? "Deleted workspace"}
											</Link>
										) : (
											<span className='text-muted-foreground'>—</span>
										)}
									</TableCell>

									<TableCell>
										<Link
											to={`/security/users/${generation.user.id}`}
											className='text-sm underline-offset-4 hover:underline'
										>
											{generation.user.username ?? "Unknown user"}
										</Link>
										{generation.user.email ? (
											<p className='mt-0.5 font-mono text-[11px] text-muted-foreground'>
												{generation.user.email}
											</p>
										) : null}
									</TableCell>

									<TableCell>
										{generation.model ? (
											<>
												<span className='font-mono text-xs'>{generation.model}</span>
												{generation.provider ? (
													<p className='mt-0.5 text-[11px] text-muted-foreground'>
														{generation.provider}
													</p>
												) : null}
											</>
										) : (
											<span className='text-sm text-muted-foreground'>—</span>
										)}
									</TableCell>

									<TableCell className='pr-6 text-right text-sm tabular-nums'>
										{formatNumber(generation.totalTokens)}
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
