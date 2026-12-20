import { apiClient } from "@/shared/api";

import type { AdminAccessRole } from "../types";

export const accessControlApi = {
	getRoles(): Promise<AdminAccessRole[]> {
		return apiClient.get<AdminAccessRole[]>("/admin/access/roles");
	},
};
