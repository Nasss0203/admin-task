import { apiClient } from "../../../shared/api";
import type { ActivateAdminRequest, ActivationAccount } from "../types";

export const activationApi = {
	verifyToken(token: string): Promise<ActivationAccount> {
		return apiClient.get<ActivationAccount>("/auth/verify-activation-token", {
			auth: false,
			params: { token },
		});
	},

	activate(payload: ActivateAdminRequest): Promise<unknown> {
		return apiClient.post("/auth/activate-admin", payload, { auth: false });
	},
};
