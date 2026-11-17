import { useQuery } from "@tanstack/react-query";

import { accessControlApi } from "../api";

export const accessControlQueryKeys = {
	roles: () => ["admin", "access", "roles"] as const,
};

export function useAdminAccessRoles() {
	return useQuery({
		queryKey: accessControlQueryKeys.roles(),
		queryFn: () => accessControlApi.getRoles(),
		staleTime: 5 * 60 * 1000,
	});
}
