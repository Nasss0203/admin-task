import { useQuery } from "@tanstack/react-query";

import { activationApi } from "../api";
import { isInvalidActivationLink } from "../services/activation";
import { authQueryKeys } from "./auth-query-keys";

export function useActivationAccount(token: string) {
	return useQuery({
		queryKey: authQueryKeys.activation(token),
		queryFn: () => activationApi.verifyToken(token),
		enabled: token !== "",
		staleTime: Infinity,
		retry: (failureCount, error) =>
			!isInvalidActivationLink(error) && failureCount < 1,
	});
}
