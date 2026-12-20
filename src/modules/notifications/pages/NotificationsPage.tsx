import { useSearchParams } from "react-router-dom";
import { useFormatter, useTranslations } from "use-intl";

import { Card, CardContent } from "@/components/ui/card";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";
import { useAdminAccess } from "@/modules/auth/hooks";
import { PageHeader } from "@/shared/components/PageHeader";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { NotificationBreakdowns } from "../components/NotificationBreakdowns";
import { NotificationDailyChart } from "../components/NotificationDailyChart";
import { NotificationOverviewCards } from "../components/NotificationOverviewCards";
import { useAdminNotificationOverview } from "../hooks";
import { NOTIFICATION_PERIOD_DAYS, type NotificationPeriodDays } from "../types";

const DEFAULT_DAYS: NotificationPeriodDays = 30;

function toPeriodDays(value: string | null): NotificationPeriodDays {
	const days = Number(value);
	return NOTIFICATION_PERIOD_DAYS.includes(days as NotificationPeriodDays)
		? (days as NotificationPeriodDays)
		: DEFAULT_DAYS;
}

function NotificationsContent() {
	const t = useTranslations("notifications");
	const tCommon = useTranslations("common");
	const formatter = useFormatter();
	const errorText = useApiErrorMessage();
	const [searchParams, setSearchParams] = useSearchParams();
	const days = toPeriodDays(searchParams.get("days"));
	const overview = useAdminNotificationOverview(days);

	function changeDays(value: string) {
		setSearchParams(Number(value) === DEFAULT_DAYS ? {} : { days: value });
	}

	return (
		<div className='space-y-4'>
			<div className='flex flex-wrap items-center gap-3'>
				<Select value={String(days)} onValueChange={changeDays}>
					<SelectTrigger className='w-40' aria-label={t("period")}>
						<SelectValue />
					</SelectTrigger>

					<SelectContent>
						{NOTIFICATION_PERIOD_DAYS.map((value) => (
							<SelectItem key={value} value={String(value)}>
								{t("lastDays", { days: value })}
							</SelectItem>
						))}
					</SelectContent>
				</Select>

				{overview.data ? (
					<span className='text-sm text-muted-foreground'>
						{t("since", {
							date: formatter.dateTime(new Date(overview.data.since), {
								day: "numeric",
								month: "short",
								year: "numeric",
								timeZone: "UTC",
							}),
						})}
					</span>
				) : null}

				{overview.isFetching ? (
					<span className='text-xs text-muted-foreground'>{tCommon("updating")}</span>
				) : null}
			</div>

			{overview.isError ? (
				<Card className='py-0 shadow-none'>
					<CardContent className='p-10 text-center text-sm text-rose-600'>
						{errorText(overview.error, t("loadFailed"))}
					</CardContent>
				</Card>
			) : (
				<>
					<NotificationOverviewCards data={overview.data} />

					{overview.data ? (
						<>
							<NotificationDailyChart days={overview.data.byDay} />
							<NotificationBreakdowns data={overview.data} />
						</>
					) : null}
				</>
			)}
		</div>
	);
}

export function NotificationsPage() {
	const t = useTranslations("notifications");
	const tCommon = useTranslations("common");
	const tNav = useTranslations("navigation");
	const access = useAdminAccess();
	const canRead =
		access.data?.permissions.includes(ADMIN_PERMISSIONS.NOTIFICATIONS_READ) ??
		false;

	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow={tNav("groups.operations")}
				title={tNav("items.notifications")}
				description={t("description")}
			/>

			{access.isPending || !canRead ? (
				<Card className='py-0 shadow-none'>
					<CardContent className='p-10 text-center text-sm text-muted-foreground'>
						{access.isPending ? tCommon("loading") : t("noPermission")}
					</CardContent>
				</Card>
			) : (
				<NotificationsContent />
			)}
		</div>
	);
}
