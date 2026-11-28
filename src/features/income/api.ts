import { apiClient } from "@/lib/api-client";
import type { CreatePlanIncomeRequest, PlanIncomeEntry } from "@/types/api";

/** Scheduled and extra income (proposed endpoints, mock only). */
export const incomeApi = {
  /** Adds a salary or an extra income. */
  add(data: CreatePlanIncomeRequest) {
    return apiClient.post<PlanIncomeEntry>("/plan/income", data);
  },

  update(id: string, data: CreatePlanIncomeRequest) {
    return apiClient.put<PlanIncomeEntry>(`/plan/income/${id}`, data);
  },

  remove(id: string) {
    return apiClient.delete<void>(`/plan/income/${id}`);
  },
};
