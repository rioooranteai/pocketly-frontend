import { apiClient } from "@/lib/api-client";
import type {
  Bill,
  BillsResponse,
  CreateBillRequest,
  PlanPreviewRequest,
  PlanPreviewResponse,
} from "@/types/api";

/**
 * Bills API (Rencana → Tagihan & utang). Every route is still a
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

  /** What a new bill would do to the daily limit, before it is saved. */
  preview(
    data: Extract<PlanPreviewRequest, { kind: "bill" }>,
    signal?: AbortSignal
  ) {
    return apiClient.post<PlanPreviewResponse>("/plan/preview", data, {
      signal,
    });
  },
};
