import { apiClient } from "@/lib/api-client";
import type {
  Bill,
  BillsResponse,
  CreateBillRequest,
  CreatePlanDepositRequest,
  CreatePlanIncomeRequest,
  CreatePlanTargetRequest,
  CreatePlanWishlistRequest,
  FinancialStatus,
  PlanIncomeEntry,
  PlanPreviewRequest,
  PlanPreviewResponse,
  PlanResponse,
  PlanTarget,
  PlanWishlistItem,
} from "@/types/api";

/**
 * Rencana API. `GET /plan` is still a proposal — its shape is drafted as
 * `PlanResponse` in `@/types/api`. Until the backend ships it, only mock
 * mode (NEXT_PUBLIC_API_MOCKING=enabled) serves it; against the real
 * backend Rencana shows its error state.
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

  /** Adds a salary or an extra income (proposed endpoint, mock only). */
  addIncome(data: CreatePlanIncomeRequest) {
    return apiClient.post<PlanIncomeEntry>("/plan/income", data);
  },

  updateIncome(id: string, data: CreatePlanIncomeRequest) {
    return apiClient.put<PlanIncomeEntry>(`/plan/income/${id}`, data);
  },

  removeIncome(id: string) {
    return apiClient.delete<void>(`/plan/income/${id}`);
  },

  /** Adds a savings fund (proposed endpoint, mock only). */
  addTarget(data: CreatePlanTargetRequest) {
    return apiClient.post<PlanTarget>("/plan/targets", data);
  },

  deposit(id: string, data: CreatePlanDepositRequest) {
    return apiClient.post<PlanTarget>(`/plan/targets/${id}/deposits`, data);
  },

  /** What a change would do before it is saved (proposed, mock only). */
  preview(data: PlanPreviewRequest, signal?: AbortSignal) {
    return apiClient.post<PlanPreviewResponse>("/plan/preview", data, {
      signal,
    });
  },

  /** Puts something on the wishlist by hand (proposed endpoint, mock only). */
  addWish(data: CreatePlanWishlistRequest) {
    return apiClient.post<PlanWishlistItem>("/plan/wishlist", data);
  },
};

/**
 * Bills API (Rencana → Tagihan & utang). Both routes are still a
 * proposal — shapes drafted as `BillsResponse` / `Bill` in `@/types/api`.
 * Until the backend ships them, only mock mode serves them.
 */
export const billsApi = {
  list(signal?: AbortSignal) {
    return apiClient.get<BillsResponse>("/bills", { signal });
  },

  /** Adds a bill, or a debt with its first payment (mock only). */
  add(data: CreateBillRequest) {
    return apiClient.post<Bill>("/bills", data);
  },

  /** Marks a bill paid today; answers the updated bill. */
  pay(id: string) {
    return apiClient.post<Bill>(`/bills/${id}/pay`);
  },
};
