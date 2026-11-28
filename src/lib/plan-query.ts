import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { useDebouncedValue } from "@/lib/use-debounced-value";
import type {
  FinancialStatus,
  PlanPreviewRequest,
  PlanPreviewResponse,
} from "@/types/api";

/**
 * The plan's cache, shared by every feature that changes it: income,
 * bills, savings and the wishlist all move the allocation and the daily
 * limit, so each write refreshes `planKeys.all` (previews included).
 */
export const planKeys = {
  all: ["plan"] as const,
  overview: (previewStatus?: FinancialStatus) =>
    [...planKeys.all, "overview", previewStatus ?? "live"] as const,
  /** A change's effect before it is saved; refetched with the plan. */
  preview: (request: PlanPreviewRequest) =>
    [...planKeys.all, "preview", request] as const,
};

/** After a write: the plan (and every preview of it) is out of date. */
export function useInvalidatePlan() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: planKeys.all });
}

/**
 * What a change in a form would do to the plan, worked out by the backend
 * (`POST /plan/preview`) — the frontend never does the maths itself. The
 * calling feature passes its own api's `preview`. Follows the form once
 * typing pauses; null asks nothing (an empty amount). While a new answer
 * loads, the last one stays on screen.
 */
export function usePlanPreview<R extends PlanPreviewRequest>(
  request: R | null,
  fetchPreview: (
    request: R,
    signal: AbortSignal
  ) => Promise<PlanPreviewResponse>
) {
  const debounced = useDebouncedValue(request);
  return useQuery({
    queryKey: debounced ? planKeys.preview(debounced) : planKeys.all,
    queryFn: ({ signal }) => fetchPreview(debounced!, signal),
    enabled: debounced !== null,
    placeholderData: keepPreviousData,
    select: (data) => data,
  });
}
