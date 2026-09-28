import type { FinancialStatus } from "@/types/api";

/**
 * Query key factory for Beranda. When the real endpoint lands, recording
 * or editing a transaction should also invalidate `homeKeys.all` — the
 * allowance, the budgets and the score all move with it.
 */
export const homeKeys = {
  all: ["home"] as const,
  overview: (previewStatus?: FinancialStatus) =>
    [...homeKeys.all, "overview", previewStatus ?? "live"] as const,
};
