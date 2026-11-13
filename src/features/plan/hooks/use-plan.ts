import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import { planApi } from "@/features/plan/api";
import { planKeys } from "@/features/plan/query-keys";
import { isApiMocking } from "@/lib/env";
import type { FinancialStatus } from "@/types/api";

const PREVIEWABLE: FinancialStatus[] = ["safe", "warning", "stop"];

/**
 * Rencana's data. Like Beranda, in dummy-data mode `?status=` on the page
 * URL forces one of the three states; the real backend ignores it.
 */
export function usePlan() {
  const params = useSearchParams();
  const requested = params.get("status");
  const previewStatus =
    isApiMocking && PREVIEWABLE.includes(requested as FinancialStatus)
      ? (requested as FinancialStatus)
      : undefined;

  // `?close=1` previews the payday "close last cycle" step.
  const closing = isApiMocking && params.get("close") === "1";

  return useQuery({
    queryKey: [...planKeys.overview(previewStatus), closing],
    queryFn: ({ signal }) => planApi.get({ previewStatus, closing, signal }),
  });
}
