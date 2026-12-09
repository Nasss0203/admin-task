import { useEffect, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { authStore } from "@/modules/auth/store/auth-store";
import { queryKeysForAdminChange } from "./admin-change-keys";
import { connectAdminRealtime } from "./admin-realtime";

export function useAdminRealtime(): void {
	const { accessToken } = useSyncExternalStore(
		authStore.subscribe,
		authStore.getState,
		authStore.getState,
	);
	const queryClient = useQueryClient();

	useEffect(() => {
		if (!accessToken) return;
		return connectAdminRealtime(
			accessToken,
			(event) => {
				if (event?.type !== "admin.changed") return;
				for (const queryKey of queryKeysForAdminChange(event.payload?.kind)) {
					void queryClient.invalidateQueries({ queryKey });
				}
			},
			() => {
				void queryClient.invalidateQueries({ queryKey: ["admin"] });
			},
		);
	}, [accessToken, queryClient]);
}
