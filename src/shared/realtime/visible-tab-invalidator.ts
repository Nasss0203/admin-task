import type { QueryClient, QueryKey } from "@tanstack/react-query";

type VisibilitySource = Pick<
	Document,
	"hidden" | "addEventListener" | "removeEventListener"
>;

export function createVisibleTabInvalidator(
	queryClient: Pick<QueryClient, "invalidateQueries" | "refetchQueries">,
	visibility: VisibilitySource,
) {
	const refetchInvalidatedOnShow = () => {
		if (visibility.hidden) return;
		void queryClient.refetchQueries({
			type: "active",
			predicate: (query) => query.state.isInvalidated,
		});
	};
	visibility.addEventListener("visibilitychange", refetchInvalidatedOnShow);

	return {
		invalidate(queryKey: QueryKey) {
			void queryClient.invalidateQueries({
				queryKey,
				refetchType: visibility.hidden ? "none" : "active",
			});
		},
		dispose() {
			visibility.removeEventListener(
				"visibilitychange",
				refetchInvalidatedOnShow,
			);
		},
	};
}
