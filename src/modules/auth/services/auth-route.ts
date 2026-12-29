export type AuthRouteDecision = "loading" | "unreachable" | "login" | "authorized";

export function getAuthRouteDecision(state: {
	isBootstrapped: boolean;
	accessToken: string | null;
	hasConnectionError: boolean;
}): AuthRouteDecision {
	if (!state.isBootstrapped) {
		return "loading";
	}

	if (state.accessToken) {
		return "authorized";
	}

	return state.hasConnectionError ? "unreachable" : "login";
}
