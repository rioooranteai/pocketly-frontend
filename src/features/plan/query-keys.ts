import type { FinancialStatus, PlanPreviewRequest } from "@/types/api";

/**
 * Query key factory for Rencana. Once editing lands (income, budgets,
 * targets), every save should invalidate `planKeys.all` and Beranda's
 * keys too — the daily allowance is computed from this plan.
 */
export const planKeys = {
  all: ["plan"] as const,
  overview: (previewStatus?: FinancialStatus) =>
    [...planKeys.all, "overview", previewStatus ?? "live"] as const,
  /** A change's effect before it is saved; refetched with the plan. */
  preview: (request: PlanPreviewRequest) =>
    [...planKeys.all, "preview", request] as const,
};

/** Bills and debts (Tagihan & utang). */
export const billKeys = {
  all: ["bills"] as const,
  list: () => [...billKeys.all, "list"] as const,
};
