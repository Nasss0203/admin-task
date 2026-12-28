import { CloudOff, LoaderCircle, ShieldAlert } from "lucide-react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { useAdminAccess, useLogout } from "@/modules/auth/hooks";
import { getAuthRouteDecision } from "@/modules/auth/services/auth-route";
import { useAuthStore } from "@/modules/auth/store/auth-store";
import { ApiError } from "@/shared/api";

export function ProtectedAdminRoute() {
	const t = useTranslations("access");
	const tCommon = useTranslations("common");
	const tLayout = useTranslations("layout");
	const logoutMutation = useLogout();
	const location = useLocation();
	const { accessToken, isBootstrapped, hasConnectionError } = useAuthStore();
	const authRouteDecision = getAuthRouteDecision({
		accessToken,
		isBootstrapped,
		hasConnectionError,
	});

	const {
		data: adminAccess,
		error,
		isError,
		isPending,
		refetch,
	} = useAdminAccess();

	if (authRouteDecision === "loading") {
		return (
			<div className='flex min-h-screen items-center justify-center'>
				<div className='flex items-center gap-2 text-sm text-muted-foreground'>
					<LoaderCircle className='size-4 animate-spin' />
					{t("verifying")}
				</div>
			</div>
		);
	}

	if (authRouteDecision === "unreachable") {
		return (
			<div className='flex min-h-screen items-center justify-center p-6'>
				<div className='w-full max-w-md rounded-xl border bg-card p-6 text-center shadow-sm'>
					<CloudOff className='mx-auto size-10 text-muted-foreground' />

					<h1 className='mt-4 text-xl font-semibold'>
						{t("unreachableTitle")}
					</h1>

					<p className='mt-2 text-sm text-muted-foreground'>
						{t("unreachableDescription")}
					</p>

					<Button
						type='button'
						className='mt-5'
						onClick={() => window.location.reload()}
					>
						{tCommon("tryAgain")}
					</Button>
				</div>
			</div>
		);
	}

	if (authRouteDecision === "login") {
		return (
			<Navigate to='/login' replace state={{ from: location.pathname }} />
		);
	}

	if (isPending) {
		return (
			<div className='flex min-h-screen items-center justify-center'>
				<div className='flex items-center gap-2 text-sm text-muted-foreground'>
					<LoaderCircle className='size-4 animate-spin' />
					{t("verifying")}
				</div>
			</div>
		);
	}

	if (isError && error instanceof ApiError && error.isUnauthorized) {
		return (
			<Navigate to='/login' replace state={{ from: location.pathname }} />
		);
	}

	if (isError) {
		const isForbidden = error instanceof ApiError && error.isForbidden;

		return (
			<div className='flex min-h-screen items-center justify-center p-6'>
				<div className='w-full max-w-md rounded-xl border bg-card p-6 text-center shadow-sm'>
					<ShieldAlert className='mx-auto size-10 text-destructive' />

					<h1 className='mt-4 text-xl font-semibold'>
						{isForbidden ? t("deniedTitle") : t("failedTitle")}
					</h1>

					<p className='mt-2 text-sm text-muted-foreground'>
						{isForbidden
							? t("deniedDescription")
							: t("failedDescription")}
					</p>

					<div className='mt-5 flex justify-center gap-2'>
						{!isForbidden && (
							<Button type='button' onClick={() => void refetch()}>
								{tCommon("tryAgain")}
							</Button>
						)}
						<Button
							type='button'
							variant='outline'
							disabled={logoutMutation.isPending}
							onClick={() => logoutMutation.mutate()}
						>
							{logoutMutation.isPending
								? tLayout("signingOut")
								: tLayout("signOut")}
						</Button>
					</div>
				</div>
			</div>
		);
	}

	if (!adminAccess) {
		return <Navigate to='/login' replace />;
	}

	return <Outlet />;
}
