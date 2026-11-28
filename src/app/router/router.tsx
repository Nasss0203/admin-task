import { createBrowserRouter, Navigate } from "react-router-dom";

import { AdminLayout } from "@/app/layouts/AdminLayout/AdminLayout";
import { AuthLayout } from "@/app/layouts/AuthLayout/AuthLayout";
import { ProtectedAdminRoute } from "@/app/router/ProtectedAdminRoute";
import { AdminRouteFallback } from "@/shared/components/AdminRouteFallback";

export const router = createBrowserRouter([
	{
		element: <AuthLayout />,
		HydrateFallback: AdminRouteFallback,
		children: [
			{
				path: "/login",
				lazy: async () => {
					const module =
						await import("@/modules/auth/pages/LoginPage");

					return {
						Component: module.LoginPage,
					};
				},
			},
		],
	},

	{
		path: "/",
		element: <ProtectedAdminRoute />,
		children: [
			{
				element: <AdminLayout />,
				HydrateFallback: AdminRouteFallback,
				children: [
					{
						index: true,
						lazy: async () => {
							const module =
								await import("@/modules/dashboard/pages/DashboardPage");

							return {
								Component: module.DashboardPage,
							};
						},
					},

					{
						path: "users",
						lazy: async () => {
							const module =
								await import("@/modules/users/pages/UsersPage");

							return {
								Component: module.UsersPage,
							};
						},
					},

					{
						path: "workspaces",
						lazy: async () => {
							const module =
								await import("@/modules/workspaces/pages/WorkspacesPage");

							return {
								Component: module.WorkspacesPage,
							};
						},
					},

					{
						path: "workspaces/:workspaceId",
						lazy: async () => {
							const module =
								await import("@/modules/workspaces/pages/WorkspaceDetailPage");

							return {
								Component: module.WorkspaceDetailPage,
							};
						},
					},

					{
						path: "teamspaces",
						lazy: async () => {
							const module =
								await import("@/modules/teamspaces/pages/TeamspacesPage");

							return {
								Component: module.TeamspacesPage,
							};
						},
					},

					{
						path: "content",
						lazy: async () => {
							const module =
								await import("@/modules/content/pages/ContentPage");

							return {
								Component: module.ContentPage,
							};
						},
					},

					{
						path: "published-sites",
						lazy: async () => {
							const module =
								await import("@/modules/published-sites/pages/PublishedSitesPage");

							return {
								Component: module.PublishedSitesPage,
							};
						},
					},

					{
						path: "published-sites/:siteId",
						lazy: async () => {
							const module =
								await import("@/modules/published-sites/pages/PublishedSiteDetailPage");

							return {
								Component: module.PublishedSiteDetailPage,
							};
						},
					},

					{
						path: "templates",
						lazy: async () => {
							const module =
								await import("@/modules/templates/pages/TemplatesPage");

							return {
								Component: module.TemplatesPage,
							};
						},
					},

					{
						path: "billing",
						lazy: async () => {
							const module =
								await import("@/modules/billing/pages/BillingPage");

							return {
								Component: module.BillingPage,
							};
						},
					},

					{
						path: "requests",
						lazy: async () => {
							const module =
								await import("@/modules/billing/pages/RequestsPage");

							return {
								Component: module.RequestsPage,
							};
						},
					},

					{
						path: "marketplace",
						lazy: async () => {
							const module =
								await import("@/modules/billing/pages/MarketplacePage");

							return {
								Component: module.MarketplacePage,
							};
						},
					},

					{
						path: "notifications",
						lazy: async () => {
							const module =
								await import("@/modules/notifications/pages/NotificationsPage");

							return {
								Component: module.NotificationsPage,
							};
						},
					},

					{
						path: "jobs",
						lazy: async () => {
							const module =
								await import("@/modules/jobs/pages/JobsPage");

							return {
								Component: module.JobsPage,
							};
						},
					},

					{
						path: "ai",
						lazy: async () => {
							const module =
								await import("@/modules/ai/pages/AiOperationsPage");

							return {
								Component: module.AiOperationsPage,
							};
						},
					},

					{
						path: "security",
						lazy: async () => {
							const module =
								await import("@/modules/security/pages/SecurityPage");

							return {
								Component: module.SecurityPage,
							};
						},
					},

					{
						path: "security/users/:userId",
						lazy: async () => {
							const module =
								await import("@/modules/security/pages/UserSecurityPage");

							return {
								Component: module.UserSecurityPage,
							};
						},
					},

					{
						path: "access-control",
						lazy: async () => {
							const module =
								await import("@/modules/access-control/pages/AccessControlPage");

							return {
								Component: module.AccessControlPage,
							};
						},
					},
				],
			},
		],
	},

	{
		path: "*",
		element: <Navigate to='/' replace />,
	},
]);
