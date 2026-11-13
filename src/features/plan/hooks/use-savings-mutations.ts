import { useMutation } from "@tanstack/react-query";

import { planApi } from "@/features/plan/api";
import { useInvalidatePlan } from "@/features/plan/hooks/use-income-mutations";
import type {
  CreatePlanTargetRequest,
  CreatePlanWishlistRequest,
} from "@/types/api";

/** Each write moves the allocation (and the daily limit) — refresh it all. */
export function useAddTarget() {
  const invalidate = useInvalidatePlan();
  return useMutation({
    mutationFn: (data: CreatePlanTargetRequest) => planApi.addTarget(data),
    onSuccess: invalidate,
  });
}

export function useDeposit() {
  const invalidate = useInvalidatePlan();
  return useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) =>
      planApi.deposit(id, { amount }),
    onSuccess: invalidate,
  });
}

/** Money back out of a fund into this cycle's cash, to cover a shortfall. */
export function useWithdraw() {
  const invalidate = useInvalidatePlan();
  return useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) =>
      planApi.withdraw(id, { amount }),
    onSuccess: invalidate,
  });
}

export function useAddWish() {
  const invalidate = useInvalidatePlan();
  return useMutation({
    mutationFn: (data: CreatePlanWishlistRequest) => planApi.addWish(data),
    onSuccess: invalidate,
  });
}
