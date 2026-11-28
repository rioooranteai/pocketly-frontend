import type { PlanTarget } from "@/types/api";

/** True when the target only gets there after its deadline. */
export function isTargetLate(target: PlanTarget): boolean {
  return target.deadline !== null && target.projected_month > target.deadline;
}
