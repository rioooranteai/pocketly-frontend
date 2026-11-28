import type { PlanPreviewRequest, PlanPreviewResponse } from "@/types/api";

/**
 * Dummy answer for the proposed `POST /plan/preview`. Static on purpose:
 * working out a deposit or a daily limit is the backend's job, so the
 * numbers don't follow what is typed. They only show the screens.
 */
export const STATIC_PREVIEW = {
  monthly_deposit: 250_000,
  daily_limit_now: 85_000,
  daily_limit_after: 70_000,
};

export function previewPlanMock(body: PlanPreviewRequest): PlanPreviewResponse {
  return {
    ...STATIC_PREVIEW,
    monthly_deposit:
      body.kind === "savings_target" ? STATIC_PREVIEW.monthly_deposit : null,
  };
}
