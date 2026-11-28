import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { planApi } from "@/features/plan/api";
import { planKeys } from "@/features/plan/query-keys";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import type { PlanPreviewRequest } from "@/types/api";

/**
 * What a change in a form would do to the plan, worked out by the backend
 * (`POST /plan/preview`) — the frontend never does the maths itself.
 * Follows the form once typing pauses; null asks nothing (an empty
 * amount). While a new answer loads, the last one stays on screen.
 */
export function usePlanPreview(request: PlanPreviewRequest | null) {
  const debounced = useDebouncedValue(request);
  return useQuery({
    queryKey: debounced ? planKeys.preview(debounced) : planKeys.all,
    queryFn: ({ signal }) => planApi.preview(debounced!, signal),
    enabled: debounced !== null,
    placeholderData: keepPreviousData,
    select: (data) => data,
  });
}
