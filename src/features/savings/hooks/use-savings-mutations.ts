import { useMutation } from "@tanstack/react-query";

import { savingsApi } from "@/features/savings/api";
import { useInvalidatePlan } from "@/lib/plan-query";
import type { CreatePlanTargetRequest } from "@/types/api";

/** Each write moves the allocation (and the daily limit) — refresh it all. */
export function useAddTarget() {
  const invalidate = useInvalidatePlan();
  return useMutation({
    mutationFn: (data: CreatePlanTargetRequest) => savingsApi.addTarget(data),
    onSuccess: invalidate,
  });
}

export function useDeposit() {
  const invalidate = useInvalidatePlan();
  return useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) =>
      savingsApi.deposit(id, { amount }),
    onSuccess: invalidate,
  });
}
