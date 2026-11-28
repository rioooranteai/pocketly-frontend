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

/** The plan's cache addresses, shared by every feature that changes it. */
export const planKeys = {
  all: ["plan"] as const,
  overview: (previewStatus?: FinancialStatus) =>
    [...planKeys.all, "overview", previewStatus ?? "live"] as const,
  /** A change's effect before it is saved; refetched with the plan. */
  preview: (request: PlanPreviewRequest | null) =>
    [...planKeys.all, "preview", request] as const,
};

/**
 * After a write to the plan (income, a bill, savings, a wish): it moves
 * the allocation and the daily limit, which Beranda shows too, and the
 * agent may report on it — so everything is refreshed, as after a
 * transaction.
 */
export function useInvalidatePlan() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries();
}

/**
 * What a change in a form would do to the plan, worked out by the backend
 * (`POST /plan/preview`) — the frontend never does the maths itself. The
 * calling feature passes its own api's `preview`. Follows the form once
 * typing pauses; null asks nothing (an empty amount) and shows nothing.
 * While a new answer loads, the last one stays on screen, marked
 * `isStale`: a form that saves the answer must wait for a fresh one.
 */
export function usePlanPreview<R extends PlanPreviewRequest>(
  request: R | null,
  fetchPreview: (
    request: R,
    signal: AbortSignal
  ) => Promise<PlanPreviewResponse>
): { data: PlanPreviewResponse | undefined; isStale: boolean } {
  // Debounced as a string: callers build a new object every render, and a
  // string only changes when what it says does.
  const key = request ? JSON.stringify(request) : null;
  const debouncedKey = useDebouncedValue(key);
  const debounced = debouncedKey ? (JSON.parse(debouncedKey) as R) : null;

  const query = useQuery({
    queryKey: planKeys.preview(debounced),
    queryFn: ({ signal }) => fetchPreview(debounced!, signal),
    enabled: debounced !== null,
    placeholderData: keepPreviousData,
  });

  if (key === null) return { data: undefined, isStale: false };
  return {
    data: query.data,
    isStale: key !== debouncedKey || query.isPlaceholderData,
  };
}
