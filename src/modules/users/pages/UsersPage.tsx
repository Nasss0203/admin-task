import { useState } from "react";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { useAdminAccess } from "@/modules/auth/hooks";
import { ADMIN_PERMISSIONS } from "@/shared/permissions";

import { PageHeader } from "@/shared/components/PageHeader";

import { InviteAdminDialog } from "../components/AdminInvitationDialogs";
import { UsersOverviewCards } from "../components/UsersOverviewCards";
import { UsersTable } from "../components/UsersTable";

export function UsersPage() {
	const t = useTranslations("users");
	const tCommon = useTranslations("common");
	const { data: access } = useAdminAccess();
	const canInvite = (access?.permissions ?? []).includes(
		ADMIN_PERMISSIONS.USERS_ROLE_UPDATE,
	);
	const [inviteOpen, setInviteOpen] = useState(false);

	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow={tCommon("platform")}
				title={t("title")}
				description={t("description")}
				actions={
					canInvite ? (
						<Button type='button' onClick={() => setInviteOpen(true)}>
							{t("inviteButton")}
						</Button>
					) : null
				}
			/>

			<UsersOverviewCards />

			<UsersTable />

			<InviteAdminDialog open={inviteOpen} onOpenChange={setInviteOpen} />
		</div>
	);
}
