import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import { activationApi } from "../api";
import { authLifecycle } from "../services/auth-lifecycle";
import type { ActivateAdminRequest } from "../types";

export function useActivateAdmin(accountEmail: string) {
	const navigate = useNavigate();
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (payload: ActivateAdminRequest) => {
			await activationApi.activate(payload);
			await authLifecycle.logout().catch(() => undefined);
		},

		onSuccess: () => {
			queryClient.removeQueries();
			navigate("/login", {
				replace: true,
				state: { activatedEmail: accountEmail },
			});
		},
	});
}
