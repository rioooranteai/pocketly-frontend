import { apiClient } from "@/lib/api-client";
import type {
  CheckBalanceRequest,
  FinancialStatus,
  HomeResponse,
} from "@/types/api";

/**
 * Beranda API. `GET /home` is still a proposal — its shape is drafted as
 * `HomeResponse` in `@/types/api`. Until the backend ships it, only mock
 * mode (NEXT_PUBLIC_API_MOCKING=enabled) serves it; against the real
 * backend Beranda shows its error state.
 */
export const homeApi = {
  /**
   * `previewStatus` exists for the dummy API only: it lets the team open
   * Beranda in any of the three states while the screen is being built.
   * The real backend decides the status itself and ignores the param.
   */
  get(previewStatus?: FinancialStatus, signal?: AbortSignal) {
    const query = previewStatus ? `?status=${previewStatus}` : "";
    return apiClient.get<HomeResponse>(`/home${query}`, { signal });
  },

  /** "Cocokkan saldo" (proposed endpoint, mock only). */
  checkBalance(data: CheckBalanceRequest) {
    return apiClient.post<void>("/home/balance", data);
  },
};
