import { useEffect, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { authStore } from "@/modules/auth/store/auth-store";
import { queryKeysForAdminChange } from "./admin-change-keys";
import { connectAdminRealtime } from "./admin-realtime";
import { createVisibleTabInvalidator } from "./visible-tab-invalidator";

export function useAdminRealtime(): void {
	const { accessToken } = useSyncExternalStore(
		authStore.subscribe,
		authStore.getState,
		authStore.getState,
	);
	const queryClient = useQueryClient();

	useEffect(() => {
		if (!accessToken) return;
		const invalidator = createVisibleTabInvalidator(queryClient, document);
		const disconnect = connectAdminRealtime(
			accessToken,
			(event) => {
				if (event?.type !== "admin.changed") return;
				for (const queryKey of queryKeysForAdminChange(event.payload?.kind)) {
					invalidator.invalidate(queryKey);
				}
			},
			() => {
				invalidator.invalidate(["admin"]);
			},
		);
		return () => {
			disconnect();
			invalidator.dispose();
		};
	}, [accessToken, queryClient]);
}
