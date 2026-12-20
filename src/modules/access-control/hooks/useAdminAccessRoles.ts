import { useQuery } from "@tanstack/react-query";

import { accessControlApi } from "../api";

import { accessControlQueryKeys } from "./access-control-query-keys";

export { accessControlQueryKeys } from "./access-control-query-keys";

export function useAdminAccessRoles() {
	return useQuery({
		queryKey: accessControlQueryKeys.roles(),
		queryFn: () => accessControlApi.getRoles(),
		staleTime: 5 * 60 * 1000,
	});
}
