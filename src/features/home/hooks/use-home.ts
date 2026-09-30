import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import { homeApi } from "@/features/home/api";
import { homeKeys } from "@/features/home/query-keys";
import { env } from "@/lib/env";
import type { FinancialStatus } from "@/types/api";

const PREVIEWABLE: FinancialStatus[] = ["safe", "warning", "stop"];

/**
 * Beranda's data. In dummy-data mode `?status=safe|warning|stop` on the
 * page URL forces a state, so all three can be reviewed without touching
 * code; against the real backend the param is ignored.
 */
export function useHome() {
  const params = useSearchParams();
  const requested = params.get("status");
  const previewStatus =
    env.NEXT_PUBLIC_API_MOCKING === "enabled" &&
    PREVIEWABLE.includes(requested as FinancialStatus)
      ? (requested as FinancialStatus)
      : undefined;

  return useQuery({
    queryKey: homeKeys.overview(previewStatus),
    queryFn: ({ signal }) => homeApi.get(previewStatus, signal),
  });
}
