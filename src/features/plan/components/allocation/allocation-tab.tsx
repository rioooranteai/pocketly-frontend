import { AllocationSummary } from "@/features/plan/components/allocation/allocation-summary";
import type { PlanResponse } from "@/types/api";

/**
 * Pembagian kebutuhan: how the income is spoken for — bills, savings,
 * and what is left, which becomes the daily allowance.
 */
export function AllocationTab({ plan }: { plan: PlanResponse }) {
  return (
    <AllocationSummary
      allocation={plan.allocation}
      daysToPayday={plan.days_to_payday}
    />
  );
}
