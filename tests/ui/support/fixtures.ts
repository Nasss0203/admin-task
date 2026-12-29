import type { AdminAccessRole } from "@/modules/access-control/types";
import type { AdminAiGeneration, AdminAiOverview } from "@/modules/ai/types";
import type { AuthUser } from "@/modules/auth/types";
import type {
	AdminBillingOverview,
	AdminBillingPaymentOrder,
	AdminBillingPlan,
	AdminBillingPlanDetail,
	AdminBillingRevenueTrend,
	AdminBillingSubscription,
	AdminBillingWebhookEvent,
	AdminLimitRequest,
	AdminMarketplaceCommissionSettings,
	AdminMarketplaceSale,
	AdminMarketplaceSalesOverview,
	AdminMarketplaceSalesTrend,
	AdminReconciliationPurchase,
} from "@/modules/billing/types";
import type {
	AdminDashboardOverview,
	AdminDashboardTrend,
} from "@/modules/dashboard/types";
import type { AdminQueueFailedJob, AdminQueueSnapshot } from "@/modules/jobs/types";
import type { AdminNotificationOverview } from "@/modules/notifications/types";
import type {
	AdminPublishedSite,
	AdminPublishedSitePage,
} from "@/modules/published-sites/types";
import type {
	AdminActionRecord,
	AdminActivity,
	AdminLoginAttempt,
	AdminSession,
	AdminUserIpHistoryItem,
} from "@/modules/security/types";
import type {
	AdminMarketplaceTemplate,
	AdminTemplateCategory,
	AdminTemplatesOverview,
} from "@/modules/templates/types";
import type {
	AdminUserDetail,
	AdminUserSummary,
	AdminUserWorkspace,
} from "@/modules/users/types";
import type {
	AdminWorkspaceDetail,
	AdminWorkspaceMember,
	AdminWorkspacePage,
	AdminWorkspaceSummary,
	AdminWorkspaceTeamspace,
	AdminWorkspaceUsage,
} from "@/modules/workspaces/types";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";
import type { PaginatedResult } from "@/shared/types/pagination.types";

export const ADMIN_ID = "admin-1";
const CREATED_AT = "2026-11-01T08:00:00.000Z";
const UPDATED_AT = "2026-12-01T08:00:00.000Z";
const CHROME_ON_WINDOWS =
	"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36";

export function page<T>(
	items: T[],
	overrides: Partial<PaginatedResult<T>> = {},
): PaginatedResult<T> {
	return {
		items,
		total: items.length,
		page: 1,
		limit: 10,
		totalPages: items.length > 0 ? 1 : 0,
		...overrides,
	};
}

export const adminUser: AuthUser = {
	id: ADMIN_ID,
	email: "root@example.test",
	username: "Root Admin",
	avatarUrl: null,
	isActive: true,
	systemRole: "SUPER_ADMIN",
	lastActiveWorkspaceId: null,
	createdAt: CREATED_AT,
	updatedAt: UPDATED_AT,
};

export const dashboardOverview: AdminDashboardOverview = {
	totalUsers: 1250,
	activeUsers: 1200,
	inactiveUsers: 50,
	totalWorkspaces: 320,
	archivedWorkspaces: 20,
	totalTeamspaces: 41,
	totalPages: 6400,
	totalAttachments: 100,
	storageBytes: 5 * 1024 ** 3,
};

export const dashboardTrend: AdminDashboardTrend = {
	days: 30,
	since: "2026-11-12T00:00:00.000Z",
	totals: { newUsers: 12, newWorkspaces: 3, newPages: 45 },
	byDay: [
		{ date: "2026-12-10", newUsers: 5, newWorkspaces: 1, newPages: 20 },
		{ date: "2026-12-11", newUsers: 7, newWorkspaces: 2, newPages: 25 },
	],
};

export const lan: AdminUserSummary = {
	id: "user-lan",
	email: "lan@example.test",
	contactEmail: null,
	username: "Lan",
	systemRole: "USER",
	isActive: true,
	isEmailVerified: true,
	createdAt: CREATED_AT,
};

export const lockedMinh: AdminUserSummary = {
	id: "user-minh",
	email: "minh@example.test",
	contactEmail: null,
	username: "Minh",
	systemRole: "SYSTEM_ADMIN",
	isActive: false,
	isEmailVerified: false,
	createdAt: CREATED_AT,
};

export const rootAsUser: AdminUserSummary = {
	id: ADMIN_ID,
	email: adminUser.email,
	contactEmail: null,
	username: adminUser.username,
	systemRole: "SUPER_ADMIN",
	isActive: true,
	isEmailVerified: true,
	createdAt: CREATED_AT,
};

export const lanDetail: AdminUserDetail = {
	...lan,
	avatarUrl: null,
	updatedAt: UPDATED_AT,
};

export const lanWorkspaces: AdminUserWorkspace[] = [
	{
		workspaceId: "ws-design",
		name: "Design Studio",
		icon: null,
		membershipType: "MEMBER",
		roleName: "OWNER",
		joinedAt: CREATED_AT,
		lastOpenedAt: UPDATED_AT,
		workspaceDeletedAt: null,
	},
	{
		workspaceId: "ws-old",
		name: "Old Project",
		icon: null,
		membershipType: "GUEST",
		roleName: null,
		joinedAt: CREATED_AT,
		lastOpenedAt: null,
		workspaceDeletedAt: UPDATED_AT,
	},
];

const lanOwner = { id: lan.id, email: lan.email, username: lan.username };

export const designWorkspace: AdminWorkspaceSummary = {
	id: "ws-design",
	name: "Design Studio",
	slug: "design-studio",
	owner: lanOwner,
	memberCount: 8,
	createdAt: CREATED_AT,
	updatedAt: UPDATED_AT,
	deletedAt: null,
};

export const trashedWorkspace: AdminWorkspaceSummary = {
	...designWorkspace,
	id: "ws-old",
	name: "Old Project",
	slug: "old-project",
	owner: null,
	deletedAt: UPDATED_AT,
};

export const designWorkspaceDetail: AdminWorkspaceDetail = {
	...designWorkspace,
	createdBy: lan.id,
	teamspaceCount: 2,
	deletedBy: null,
};

export const workspaceUsage: AdminWorkspaceUsage = {
	workspaceId: "ws-design",
	plan: { id: "plan-plus", code: "PLUS", name: "Plus" },
	periodStart: CREATED_AT,
	periodEnd: UPDATED_AT,
	usagePeriod: { start: CREATED_AT, end: UPDATED_AT },
	features: [
		{ code: "MAX_MEMBERS", name: "Members", valueType: "NUMBER", limit: 10, usage: 8 },
		{ code: "MAX_TEAMSPACES", name: "Teamspaces", valueType: "NUMBER", limit: 2, usage: 2 },
		{ code: "MAX_STORAGE_MB", name: "Storage", valueType: "NUMBER", limit: 2048, usage: 512 },
		{ code: "AI_REQUESTS_MONTHLY", name: "AI", valueType: "NUMBER", limit: 100, usage: 5 },
		{ code: "PUBLIC_PAGE", name: "Public", valueType: "BOOLEAN", limit: true, usage: null },
	],
};

export const workspaceMember: AdminWorkspaceMember = {
	userId: lan.id,
	email: lan.email,
	username: lan.username,
	avatarUrl: null,
	roleName: "OWNER",
	isActive: true,
	joinedAt: CREATED_AT,
	lastOpenedAt: null,
};

export const workspaceTeamspace: AdminWorkspaceTeamspace = {
	id: "ts-brand",
	workspaceId: "ws-design",
	name: "Brand",
	visibility: "PRIVATE",
	createdBy: lan.id,
	memberCount: 3,
	pageCount: 12,
	createdAt: CREATED_AT,
	updatedAt: UPDATED_AT,
};

export const workspacePage: AdminWorkspacePage = {
	id: "page-logo",
	workspaceId: "ws-design",
	teamspaceId: "ts-brand",
	parentPageId: "page-root",
	title: "Logo guideline",
	slug: null,
	icon: null,
	coverUrl: null,
	createdBy: lan.id,
	createdAt: CREATED_AT,
	updatedAt: UPDATED_AT,
};

const workspaceRef = { id: "ws-design", name: "Design Studio", slug: "design-studio" };
const plusPlanRef = { id: "plan-plus", code: "PLUS", name: "Plus" };

export const billingOverview: AdminBillingOverview = {
	paidRevenueThisMonth: 5_000_000,
	activeSubscriptions: 17,
	pendingPayments: 4,
	failedOrExpiredPayments: 6,
	failedWebhookEvents: 2,
	currency: "VND",
};

export const revenueTrend: AdminBillingRevenueTrend = {
	days: 30,
	since: "2026-11-12T00:00:00.000Z",
	currency: "VND",
	totals: { paidRevenue: 900_000, paidOrders: 3, failedOrders: 1 },
	byDay: [{ date: "2026-12-11", paidRevenue: 900_000, paidOrders: 3, failedOrders: 1 }],
};

export const subscription: AdminBillingSubscription = {
	id: "sub-1",
	workspace: workspaceRef,
	plan: plusPlanRef,
	planPrice: { id: "price-m", billingInterval: "MONTHLY", amount: 99_000, currency: "VND" },
	provider: "STRIPE",
	status: "ACTIVE",
	currentPeriodStart: CREATED_AT,
	currentPeriodEnd: UPDATED_AT,
	cancelAtPeriodEnd: false,
	canceledAt: null,
	latestPayment: {
		id: "order-1",
		orderCode: "ORD-001",
		provider: "STRIPE",
		status: "PAID",
		amount: 99_000,
		currency: "VND",
		paidAt: CREATED_AT,
		createdAt: CREATED_AT,
	},
	createdAt: CREATED_AT,
	updatedAt: UPDATED_AT,
};

export const paymentOrder: AdminBillingPaymentOrder = {
	id: "order-1",
	subscriptionId: "sub-1",
	workspace: workspaceRef,
	plan: plusPlanRef,
	planPrice: { id: "price-m", billingInterval: "MONTHLY", amount: 120_000, currency: "VND" },
	provider: "STRIPE",
	orderCode: "ORD-001",
	amount: 99_000,
	currency: "VND",
	status: "PAID",
	expiresAt: null,
	paidAt: CREATED_AT,
	createdBy: lan.id,
	latestTransaction: null,
	createdAt: CREATED_AT,
	updatedAt: UPDATED_AT,
};

export const webhookEvent: AdminBillingWebhookEvent = {
	id: "event-1",
	provider: "STRIPE",
	providerEventId: "evt_001",
	eventType: "checkout.session.completed",
	status: "PROCESSED",
	paymentOrder: {
		id: "order-1",
		orderCode: "ORD-001",
		status: "PAID",
		workspace: workspaceRef,
		plan: plusPlanRef,
	},
	processedAt: UPDATED_AT,
	createdAt: CREATED_AT,
};

export const plusPlan: AdminBillingPlan = {
	id: "plan-plus",
	code: "PLUS",
	name: "Plus",
	description: "For small teams",
	isActive: true,
	isPublic: true,
	yearlyDiscountBps: 2_000,
	prices: [
		{
			id: "price-m",
			billingInterval: "MONTHLY",
			currency: "VND",
			amount: 100_000,
			isActive: true,
			createdAt: CREATED_AT,
			updatedAt: UPDATED_AT,
		},
		{
			id: "price-y",
			billingInterval: "YEARLY",
			currency: "VND",
			amount: 960_000,
			isActive: true,
			createdAt: CREATED_AT,
			updatedAt: UPDATED_AT,
		},
	],
	createdAt: CREATED_AT,
	updatedAt: UPDATED_AT,
};

export const plusPlanDetail: AdminBillingPlanDetail = {
	...plusPlan,
	features: [
		{
			id: "feature-members",
			planFeatureId: "pf-members",
			code: "MAX_MEMBERS",
			name: "Maximum members",
			description: null,
			valueType: "NUMBER",
			value: 10,
			isConfigured: true,
		},
		{
			id: "feature-public",
			planFeatureId: "pf-public",
			code: "PUBLIC_PAGE",
			name: "Public pages",
			description: "Publish pages to the web",
			valueType: "BOOLEAN",
			value: false,
			isConfigured: true,
		},
		{
			id: "feature-support",
			planFeatureId: null,
			code: "SUPPORT_LEVEL",
			name: "Support level",
			description: null,
			valueType: "STRING",
			value: "Email",
			isConfigured: false,
		},
	],
};

export const limitRequest: AdminLimitRequest = {
	id: "limit-1",
	workspace: { id: "ws-design", name: "Design Studio" },
	featureCode: "MAX_MEMBERS",
	requestedAmount: 500,
	reason: "We are hiring",
	status: "PENDING",
	requester: { id: lan.id, email: lan.email },
	grantedAmount: null,
	rejectionReason: null,
	reviewedBy: null,
	reviewedAt: null,
	revokedBy: null,
	revokedAt: null,
	revocationReason: null,
	createdAt: CREATED_AT,
};

export const commission: AdminMarketplaceCommissionSettings = {
	rateBps: 1_000,
	history: [
		{ id: "rate-1", rateBps: 1_000, createdBy: "root@example.test", createdAt: CREATED_AT },
	],
};

export const salesOverview: AdminMarketplaceSalesOverview = {
	thisMonth: {
		grossSales: 1_000_000,
		platformRevenue: 100_000,
		creatorEarnings: 900_000,
		paidPurchases: 9,
	},
	allTime: {
		grossSales: 3_000_000,
		platformRevenue: 300_000,
		creatorEarnings: 2_700_000,
		paidPurchases: 27,
	},
	timeZone: "Asia/Ho_Chi_Minh",
	currency: "VND",
};

export const salesTrend: AdminMarketplaceSalesTrend = {
	days: 30,
	since: "2026-11-12T00:00:00.000Z",
	currency: "VND",
	totals: { grossSales: 400_000, platformFees: 40_000, orders: 2 },
	byDay: [{ date: "2026-12-11", grossSales: 400_000, platformFees: 40_000, orders: 2 }],
};

const buyer = { id: "user-hoa", email: "hoa@example.test", username: "Hoa" };

export const sale: AdminMarketplaceSale = {
	id: "sale-1",
	orderCode: "TPL-001",
	provider: "STRIPE",
	template: { id: "tpl-1", name: "Sprint planner" },
	buyer,
	creator: lanOwner,
	amount: 200_000,
	commissionRateBps: 1_000,
	platformFeeAmount: 20_000,
	creatorEarnings: 180_000,
	currency: "VND",
	paidAt: UPDATED_AT,
};

export const reconciliation: AdminReconciliationPurchase = {
	id: "purchase-1",
	orderCode: "TPL-009",
	provider: "STRIPE",
	status: "RECONCILIATION_REQUIRED",
	amount: 200_000,
	currency: "VND",
	template: { id: "tpl-1", name: "Sprint planner" },
	buyer,
	buyerOwnsTemplate: false,
	createdAt: CREATED_AT,
	updatedAt: UPDATED_AT,
};

export const site: AdminPublishedSite = {
	id: "site-1",
	subdomain: "lan-docs",
	url: "https://lan-docs.example.test",
	rootPage: { id: "page-root", title: "Handbook" },
	workspace: { id: "ws-design", name: "Design Studio" },
	creator: lanOwner,
	allowUpdates: true,
	publicPages: 5,
	lastPublishedAt: UPDATED_AT,
	createdAt: CREATED_AT,
	disabledAt: null,
	moderation: null,
};

export const moderatedSite: AdminPublishedSite = {
	...site,
	id: "site-2",
	subdomain: "spam-site",
	url: null,
	rootPage: { id: "page-spam", title: "" },
	allowUpdates: false,
	disabledAt: UPDATED_AT,
	moderation: {
		disabledAt: UPDATED_AT,
		disabledBy: { id: ADMIN_ID, email: adminUser.email, username: adminUser.username },
		reason: "Spam links",
	},
};

export const livePage: AdminPublishedSitePage = {
	publicationId: "pub-1",
	pageId: "page-root",
	title: "Handbook",
	path: "/",
	publicationType: "DIRECT",
	includeDescendants: true,
	pageDeletedAt: null,
	publishedBy: lanOwner,
	publishedAt: CREATED_AT,
	unpublishedAt: null,
	live: true,
	notLiveReason: null,
};

export const trashedPage: AdminPublishedSitePage = {
	...livePage,
	publicationId: "pub-2",
	pageId: "page-old",
	title: "Old policy",
	path: "/old-policy",
	publicationType: "INHERITED",
	includeDescendants: false,
	live: false,
	notLiveReason: "PAGE_IN_TRASH",
};

export const templatesOverview: AdminTemplatesOverview = {
	listings: 30,
	published: 25,
	draft: 5,
	paid: 11,
	free: 19,
	grossSales: 3_000_000,
	currency: "VND",
};

export const marketplaceTemplate: AdminMarketplaceTemplate = {
	listingId: "listing-1",
	template: { id: "tpl-1", name: "Sprint planner", coverUrl: null },
	creator: lanOwner,
	workspace: { id: "ws-design", name: "Design Studio" },
	status: "PUBLISHED",
	offerType: "PAID",
	priceAmount: 200_000,
	currency: "VND",
	categories: [{ id: "cat-work", name: "Work" }],
	stats: {
		likes: 14,
		reviews: 6,
		averageRating: 4.5,
		paidPurchases: 9,
		grossSales: 1_800_000,
	},
	publishedAt: CREATED_AT,
	updatedAt: UPDATED_AT,
};

export const draftTemplate: AdminMarketplaceTemplate = {
	...marketplaceTemplate,
	listingId: "listing-2",
	template: {
		id: "tpl-2",
		name: "Reading list",
		coverUrl: "https://cdn.example.test/cover.png",
	},
	status: "DRAFT",
	offerType: "FREE",
	priceAmount: 0,
	categories: [],
	stats: { likes: 0, reviews: 0, averageRating: null, paidPurchases: 0, grossSales: 0 },
	publishedAt: null,
};

export const workCategory: AdminTemplateCategory = {
	id: "cat-work",
	name: "Work",
	slug: "work",
	description: "Office templates",
	is_active: true,
	sort_order: 1,
	created_at: CREATED_AT,
	updated_at: UPDATED_AT,
};

export const hiddenCategory: AdminTemplateCategory = {
	...workCategory,
	id: "cat-travel",
	name: "Travel",
	slug: "travel",
	description: null,
	is_active: false,
	sort_order: 2,
};

export const aiOverview: AdminAiOverview = {
	days: 30,
	since: "2026-11-12T00:00:00.000Z",
	generations: {
		total: 40,
		failed: 4,
		processing: 1,
		succeeded: 35,
		successRate: 89.7,
		byStatus: [
			{ status: "COMPLETED", count: 35 },
			{ status: "FAILED", count: 4 },
		],
	},
	tokens: { prompt: 12_000, completion: 8_000, total: 20_000 },
	cost: { tracked: false, totals: [] },
	byDay: [
		{ date: "2026-12-10", total: 0, failed: 0, promptTokens: 0, completionTokens: 0 },
		{
			date: "2026-12-11",
			total: 40,
			failed: 4,
			promptTokens: 12_000,
			completionTokens: 8_000,
		},
	],
	byCapability: [{ capability: "GENERATE_PAGE_COMPOSITION", total: 40, failed: 4 }],
	byModel: [
		{ provider: "openai", model: "test-model", requests: 40, totalTokens: 20_000 },
	],
	topWorkspaces: [
		{
			workspaceId: "ws-design",
			name: "Design Studio",
			generations: 40,
			totalTokens: 20_000,
		},
	],
	topErrors: [{ errorCode: "AI_TIMEOUT", count: 4 }],
	askEvents: [{ status: "GENERATION_CREATED", count: 30 }],
};

export const aiGeneration: AdminAiGeneration = {
	id: "gen-1",
	capability: "GENERATE_PAGE_COMPOSITION",
	status: "FAILED",
	provider: "openai",
	model: "test-model",
	workspace: { id: "ws-design", name: "Design Studio" },
	user: { id: lan.id, username: lan.username, email: lan.email },
	totalTokens: 512,
	errorCode: "AI_TIMEOUT",
	errorMessage: "Model did not answer in time",
	createdAt: UPDATED_AT,
	appliedAt: null,
};

export const notificationOverview: AdminNotificationOverview = {
	days: 30,
	since: "2026-11-12T00:00:00.000Z",
	notifications: {
		total: 80,
		read: 60,
		unread: 20,
		archived: 7,
		readRate: 75,
		receivers: 18,
	},
	byDay: [
		{ date: "2026-12-10", total: 0, read: 0 },
		{ date: "2026-12-11", total: 80, read: 60 },
	],
	byType: [{ type: "comment.mentioned", total: 80, read: 60 }],
	bySender: [{ senderType: "USER", total: 80 }],
	topWorkspaces: [{ workspaceId: "ws-design", name: "Design Studio", total: 80 }],
	slack: {
		total: 12,
		failed: 3,
		byStatus: [{ status: "SENT", count: 9 }],
		recentFailures: [
			{
				notificationType: "workspace.invite",
				error: "channel_not_found",
				attempts: 5,
				createdAt: UPDATED_AT,
			},
		],
	},
	email: { tracked: false },
};

export const slackQueue: AdminQueueSnapshot = {
	name: "slack-delivery",
	paused: false,
	schedulers: 0,
	counts: {
		waiting: 2,
		active: 1,
		delayed: 3,
		prioritized: 1,
		waitingChildren: 0,
		completed: 50,
		failed: 11,
	},
	recentFailures: [],
};

export const expiryQueue: AdminQueueSnapshot = {
	name: "billing-subscription-expiry",
	paused: true,
	schedulers: 1,
	counts: {
		waiting: 0,
		active: 0,
		delayed: 1,
		prioritized: 0,
		waitingChildren: 0,
		completed: 4,
		failed: 0,
	},
	recentFailures: [],
};

export const failedJob: AdminQueueFailedJob = {
	id: "77",
	name: "deliver-message",
	attemptsMade: 5,
	failedAt: UPDATED_AT,
	failedReason: "channel_not_found",
};

export const accessRoles: AdminAccessRole[] = [
	{ systemRole: "SUPER_ADMIN", permissions: Object.values(ADMIN_PERMISSIONS) },
	{
		systemRole: "SYSTEM_ADMIN",
		permissions: [ADMIN_PERMISSIONS.USERS_READ, ADMIN_PERMISSIONS.AI_READ],
	},
];

export const session: AdminSession = {
	id: "session-1",
	user: { id: lan.id, username: lan.username, email: lan.email, systemRole: "USER" },
	ipAddress: "203.0.113.7",
	userAgent: CHROME_ON_WINDOWS,
	lastActiveAt: UPDATED_AT,
	expiresAt: "2026-12-30T08:00:00.000Z",
};

export const activity: AdminActivity = {
	id: "activity-1",
	action: "PAGE_CREATED",
	entityType: "PAGE",
	entityId: "page-logo",
	field: null,
	isSystem: false,
	createdAt: UPDATED_AT,
	actor: lanOwner,
	workspace: { id: "ws-design", name: "Design Studio" },
	page: { id: "page-logo", title: "Logo guideline" },
};

export const loginAttempt: AdminLoginAttempt = {
	id: "attempt-1",
	method: "PASSWORD",
	result: "FAILED",
	reason: "WRONG_PASSWORD",
	attemptedEmail: lan.email,
	ipAddress: "203.0.113.9",
	userAgent: CHROME_ON_WINDOWS,
	createdAt: UPDATED_AT,
	user: lanOwner,
};

export const adminAction: AdminActionRecord = {
	id: "action-1",
	action: "USER_ROLE_CHANGED",
	targetType: "USER",
	targetId: lan.id,
	targetLabel: lan.email,
	changes: { systemRole: { from: "USER", to: "SYSTEM_ADMIN" } },
	ipAddress: "203.0.113.1",
	userAgent: CHROME_ON_WINDOWS,
	createdAt: UPDATED_AT,
	actor: {
		id: ADMIN_ID,
		username: adminUser.username,
		email: adminUser.email,
		systemRole: "SUPER_ADMIN",
	},
};

export const ipHistoryItem: AdminUserIpHistoryItem = {
	ipAddress: "203.0.113.7",
	userAgent: CHROME_ON_WINDOWS,
	firstSeenAt: CREATED_AT,
	lastSeenAt: UPDATED_AT,
	tokensIssued: 21,
	hasOpenSession: true,
};
