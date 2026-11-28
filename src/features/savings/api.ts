import { apiClient } from "@/lib/api-client";
import type {
  CreatePlanDepositRequest,
  CreatePlanTargetRequest,
  PlanPreviewRequest,
  PlanPreviewResponse,
  PlanTarget,
} from "@/types/api";

/** Savings funds and deposits (proposed endpoints, mock only). */
export const savingsApi = {
  /** Adds a savings fund. */
  addTarget(data: CreatePlanTargetRequest) {
    return apiClient.post<PlanTarget>("/plan/targets", data);
  },

  deposit(id: string, data: CreatePlanDepositRequest) {
    return apiClient.post<PlanTarget>(`/plan/targets/${id}/deposits`, data);
  },

  /** What a new fund or a deposit would do, before it is saved. */
  preview(
    data: Extract<PlanPreviewRequest, { kind: "savings_target" | "deposit" }>,
    signal?: AbortSignal
  ) {
    return apiClient.post<PlanPreviewResponse>("/plan/preview", data, {
      signal,
    });
  },
};
