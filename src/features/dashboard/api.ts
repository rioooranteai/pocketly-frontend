import { apiClient } from "@/lib/api-client";
import type { DashboardResponse } from "@/types/api";

/**
 * Dashboard API. `GET /dashboard` is still a proposal — its shape is
 * drafted as `DashboardResponse` in `@/types/api`. Until the backend
 * ships it, only mock mode (NEXT_PUBLIC_API_MOCKING=enabled) serves it;
 * against the real backend the dashboard shows its error state.
 */
export const dashboardApi = {
  get(signal?: AbortSignal) {
    return apiClient.get<DashboardResponse>("/api/v1/dashboard", { signal });
  },
};
