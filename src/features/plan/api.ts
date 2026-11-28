import { apiClient } from "@/lib/api-client";
import type { FinancialStatus, PlanResponse } from "@/types/api";

/**
 * Rencana API. `GET /plan` is still a proposal — its shape is drafted as
 * `PlanResponse` in `@/types/api`. Until the backend ships it, only mock
 * mode (NEXT_PUBLIC_API_MOCKING=enabled) serves it; against the real
 * backend Rencana shows its error state. What feeds the plan — income,
 * bills, savings, the wishlist — is written through its own feature.
 */
export const planApi = {
  /**
   * `previewStatus` exists for the dummy API only (same as Beranda's):
   * it opens the plan in any of the three states. The real backend works
   * the status out itself and ignores the param.
   */
  get({
    previewStatus,
    signal,
  }: {
    previewStatus?: FinancialStatus;
    signal?: AbortSignal;
  } = {}) {
    const query = previewStatus ? `?status=${previewStatus}` : "";
    return apiClient.get<PlanResponse>(`/plan${query}`, { signal });
  },
};
