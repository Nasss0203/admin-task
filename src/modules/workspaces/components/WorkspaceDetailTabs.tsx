import { useState, type FormEvent, type ReactNode } from "react";
import { Search, X } from "lucide-react";
import { useTranslations } from "use-intl";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { codeLabel } from "@/i18n/code-label";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useFormat } from "@/i18n/use-format";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { TablePagination } from "@/shared/components/TablePagination";

import {
	useAdminWorkspaceMembers,
	useAdminWorkspacePages,
	useAdminWorkspaceTeamspaces,
} from "../hooks";
import type { AdminWorkspaceDetail, TeamspaceVisibility } from "../types";

const PAGE_SIZE = 10;

const VISIBILITIES = [
	"OPEN",
	"CLOSED",
	"PRIVATE",
] as const satisfies readonly TeamspaceVisibility[];

type CountKey = "memberCount" | "teamspaceCount" | "pageCount";

const ALL_TEAMSPACES = "ALL";

type ListQuery = {
	data?: { total: number; page: number; limit: number; totalPages: number };
	isPending: boolean;
	isError: boolean;
	isFetching: boolean;
	error: unknown;
};

function useSearchState() {
	const [page, setPage] = useState(1);
	const [draft, setDraft] = useState("");
	const [search, setSearch] = useState("");

	return {
		page,
		setPage,
		draft,
		setDraft,
		search,
		submit(event: FormEvent<HTMLFormElement>) {
			event.preventDefault();
			setPage(1);
			setSearch(draft.trim());
		},
		clear() {
			setDraft("");
			setSearch("");
			setPage(1);
		},
	};
}

function SearchBar({
	state,
	placeholder,
	total,
	countKey,
	children,
}: {
	state: ReturnType<typeof useSearchState>;
	placeholder: string;
	total: number | undefined;
	countKey: CountKey;
	children?: ReactNode;
}) {
	const t = useTranslations("workspaces.tabs");
	const tCommon = useTranslations("common");

	return (
		<div className='flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center'>
			<form onSubmit={state.submit} className='flex max-w-md min-w-64 gap-2 lg:min-w-80'>
				<div className='relative flex-1'>
					<Search className='absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />

					<Input
						value={state.draft}
						onChange={(event) => state.setDraft(event.target.value)}
						maxLength={100}
						className='pl-9'
						placeholder={placeholder}
					/>
				</div>

				<Button type='submit' variant='outline'>
					{tCommon("search")}
				</Button>
			</form>

			{children}

			{state.search ? (
				<Button type='button' variant='ghost' onClick={state.clear}>
					<X className='size-4' />
					{tCommon("clearFilters")}
				</Button>
			) : null}

			{total !== undefined ? (
				<span className='text-sm text-muted-foreground lg:ml-auto'>
					{t(countKey, { count: total })}
				</span>
			) : null}
		</div>
	);
}

function ListBody({
	query,
	columnCount,
	isEmpty,
	emptyText,
	children,
}: {
	query: ListQuery;
	columnCount: number;
	isEmpty: boolean;
	emptyText: string;
	children: ReactNode;
}) {
	const t = useTranslations("workspaces.tabs");
	const tCommon = useTranslations("common");
	const errorText = useApiErrorMessage();

	if (query.isPending || query.isError || isEmpty) {
		return (
			<TableRow>
				<TableCell
					colSpan={columnCount}
					className={`h-32 text-center ${query.isError ? "text-rose-600" : "text-muted-foreground"}`}
				>
					{query.isPending
						? tCommon("loading")
						: query.isError
							? errorText(query.error, t("loadError"))
							: emptyText}
				</TableCell>
			</TableRow>
		);
	}

	return <>{children}</>;
}

function ListPagination({
	query,
	page,
	onPageChange,
}: {
	query: ListQuery;
	page: number;
	onPageChange: (page: number) => void;
}) {
	return (
		<TablePagination
			page={query.data?.page ?? page}
			limit={query.data?.limit ?? PAGE_SIZE}
			total={query.data?.total ?? 0}
			totalPages={query.data?.totalPages ?? 0}
			isFetching={query.isFetching}
			onPageChange={onPageChange}
		/>
	);
}

function MembersTab({ workspaceId }: { workspaceId: string }) {
	const t = useTranslations("workspaces.tabs");
	const tCommon = useTranslations("common");
	const format = useFormat();
	const state = useSearchState();
	const query = useAdminWorkspaceMembers(workspaceId, {
		page: state.page,
		limit: PAGE_SIZE,
		search: state.search || undefined,
	});
	const items = query.data?.items ?? [];

	return (
		<>
			<SearchBar
				state={state}
				placeholder={t("memberSearch")}
				total={query.data?.total}
				countKey='memberCount'
			/>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-64 pl-6'>{t("member")}</TableHead>
							<TableHead>{t("role")}</TableHead>
							<TableHead>{t("account")}</TableHead>
							<TableHead className='min-w-40'>{t("joined")}</TableHead>
							<TableHead className='min-w-40 pr-6'>{t("lastOpened")}</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						<ListBody
							query={query}
							columnCount={5}
							isEmpty={items.length === 0}
							emptyText={t("membersEmpty")}
						>
							{items.map((member) => (
								<TableRow key={member.userId}>
									<TableCell className='pl-6'>
										<div className='flex items-center gap-3'>
											<Avatar className='size-8'>
												{member.avatarUrl ? (
													<AvatarImage src={member.avatarUrl} alt='' />
												) : null}
												<AvatarFallback className='bg-primary/10 text-xs font-semibold text-primary'>
													{member.username.slice(0, 2).toUpperCase()}
												</AvatarFallback>
											</Avatar>

											<div className='min-w-0'>
												<p className='font-medium'>{member.username}</p>
												<p className='mt-0.5 font-mono text-[11px] text-muted-foreground'>
													{member.email}
												</p>
											</div>
										</div>
									</TableCell>

									<TableCell>
										<Badge
											variant={
												member.roleName === "OWNER"
													? "default"
													: "secondary"
											}
											className='font-normal'
										>
											{member.roleName === "OWNER" ? t("owner") : t("memberRole")}
										</Badge>
									</TableCell>

									<TableCell>
										<StatusBadge
											status={member.isActive ? "active" : "suspended"}
											label={
												member.isActive
													? tCommon("accountStatus.active")
													: tCommon("accountStatus.locked")
											}
										/>
									</TableCell>

									<TableCell className='text-xs text-muted-foreground'>
										{format.dateTime(member.joinedAt)}
									</TableCell>

									<TableCell className='pr-6 text-xs text-muted-foreground'>
										{format.dateTime(member.lastOpenedAt)}
									</TableCell>
								</TableRow>
							))}
						</ListBody>
					</TableBody>
				</Table>
			</div>

			<ListPagination
				query={query}
				page={state.page}
				onPageChange={state.setPage}
			/>
		</>
	);
}

function TeamspacesTab({ workspaceId }: { workspaceId: string }) {
	const t = useTranslations("workspaces.tabs");
	const format = useFormat();
	const state = useSearchState();
	const query = useAdminWorkspaceTeamspaces(workspaceId, {
		page: state.page,
		limit: PAGE_SIZE,
		search: state.search || undefined,
	});
	const items = query.data?.items ?? [];

	return (
		<>
			<SearchBar
				state={state}
				placeholder={t("teamspaceSearch")}
				total={query.data?.total}
				countKey='teamspaceCount'
			/>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-56 pl-6'>{t("teamspace")}</TableHead>
							<TableHead>{t("visibility")}</TableHead>
							<TableHead>{t("membersColumn")}</TableHead>
							<TableHead>{t("pagesColumn")}</TableHead>
							<TableHead className='min-w-40 pr-6'>{t("created")}</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						<ListBody
							query={query}
							columnCount={5}
							isEmpty={items.length === 0}
							emptyText={t("teamspacesEmpty")}
						>
							{items.map((teamspace) => (
								<TableRow key={teamspace.id}>
									<TableCell className='pl-6 font-medium'>
										{teamspace.name}
									</TableCell>

									<TableCell>
										<Badge variant='secondary' className='font-normal'>
											{codeLabel(
												VISIBILITIES,
												teamspace.visibility,
												(code) => t(`visibilities.${code}`),
											)}
										</Badge>
									</TableCell>

									<TableCell>{format.number(teamspace.memberCount)}</TableCell>

									<TableCell>{format.number(teamspace.pageCount)}</TableCell>

									<TableCell className='pr-6 text-xs text-muted-foreground'>
										{format.dateTime(teamspace.createdAt)}
									</TableCell>
								</TableRow>
							))}
						</ListBody>
					</TableBody>
				</Table>
			</div>

			<ListPagination
				query={query}
				page={state.page}
				onPageChange={state.setPage}
			/>
		</>
	);
}

function PagesTab({ workspaceId }: { workspaceId: string }) {
	const t = useTranslations("workspaces.tabs");
	const format = useFormat();
	const state = useSearchState();
	const [teamspaceId, setTeamspaceId] = useState(ALL_TEAMSPACES);
	const teamspacesQuery = useAdminWorkspaceTeamspaces(workspaceId, {
		page: 1,
		limit: 100,
	});
	const query = useAdminWorkspacePages(workspaceId, {
		page: state.page,
		limit: PAGE_SIZE,
		search: state.search || undefined,
		teamspaceId: teamspaceId === ALL_TEAMSPACES ? undefined : teamspaceId,
	});
	const items = query.data?.items ?? [];
	const teamspaces = teamspacesQuery.data?.items ?? [];
	const teamspaceNames = new Map(
		teamspaces.map((teamspace) => [teamspace.id, teamspace.name]),
	);

	return (
		<>
			<SearchBar
				state={state}
				placeholder={t("pageSearch")}
				total={query.data?.total}
				countKey='pageCount'
			>
				<Select
					value={teamspaceId}
					onValueChange={(value) => {
						setTeamspaceId(value);
						state.setPage(1);
					}}
				>
					<SelectTrigger className='w-48' aria-label={t("filterByTeamspace")}>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						<SelectItem value={ALL_TEAMSPACES}>{t("allTeamspaces")}</SelectItem>
						{teamspaces.map((teamspace) => (
							<SelectItem key={teamspace.id} value={teamspace.id}>
								{teamspace.name}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</SearchBar>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-64 pl-6'>{t("page")}</TableHead>
							<TableHead>{t("teamspace")}</TableHead>
							<TableHead className='min-w-40'>{t("created")}</TableHead>
							<TableHead className='min-w-40 pr-6'>{t("updated")}</TableHead>
						</TableRow>
					</TableHeader>

					<TableBody>
						<ListBody
							query={query}
							columnCount={4}
							isEmpty={items.length === 0}
							emptyText={t("pagesEmpty")}
						>
							{items.map((page) => (
								<TableRow key={page.id}>
									<TableCell className='pl-6'>
										<p className='font-medium'>
											{page.title || t("untitled")}
										</p>
										{page.parentPageId ? (
											<p className='mt-0.5 text-[11px] text-muted-foreground'>
												{t("subPage")}
											</p>
										) : null}
									</TableCell>

									<TableCell className='text-sm'>
										{page.teamspaceId
											? (teamspaceNames.get(page.teamspaceId) ?? "—")
											: t("noTeamspace")}
									</TableCell>

									<TableCell className='text-xs text-muted-foreground'>
										{format.dateTime(page.createdAt)}
									</TableCell>

									<TableCell className='pr-6 text-xs text-muted-foreground'>
										{format.dateTime(page.updatedAt)}
									</TableCell>
								</TableRow>
							))}
						</ListBody>
					</TableBody>
				</Table>
			</div>

			<ListPagination
				query={query}
				page={state.page}
				onPageChange={state.setPage}
			/>
		</>
	);
}

export function WorkspaceDetailTabs({
	workspace,
}: {
	workspace: AdminWorkspaceDetail;
}) {
	const t = useTranslations("workspaces.tabs");

	return (
		<Tabs defaultValue='members' className='gap-4'>
			<TabsList>
				<TabsTrigger value='members'>
					{t("members", { count: workspace.memberCount })}
				</TabsTrigger>
				<TabsTrigger value='teamspaces'>
					{t("teamspaces", { count: workspace.teamspaceCount })}
				</TabsTrigger>
				<TabsTrigger value='pages'>{t("pages")}</TabsTrigger>
			</TabsList>

			<div className='overflow-hidden rounded-xl border bg-card'>
				<TabsContent value='members'>
					<MembersTab workspaceId={workspace.id} />
				</TabsContent>

				<TabsContent value='teamspaces'>
					<TeamspacesTab workspaceId={workspace.id} />
				</TabsContent>

				<TabsContent value='pages'>
					<PagesTab workspaceId={workspace.id} />
				</TabsContent>
			</div>
		</Tabs>
	);
}
