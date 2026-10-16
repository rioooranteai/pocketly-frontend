import { useMutation, useQueryClient } from "@tanstack/react-query";

import { planApi } from "@/features/plan/api";
import { planKeys } from "@/features/plan/query-keys";
import type { CreatePlanIncomeRequest } from "@/types/api";

/** Every income write moves the plan's totals — refresh all of it. */
export function useInvalidatePlan() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: planKeys.all });
}

export function useAddIncome() {
  const invalidate = useInvalidatePlan();
  return useMutation({
    mutationFn: (data: CreatePlanIncomeRequest) => planApi.addIncome(data),
    onSuccess: invalidate,
  });
}

export function useUpdateIncome() {
  const invalidate = useInvalidatePlan();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreatePlanIncomeRequest }) =>
      planApi.updateIncome(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteIncome() {
  const invalidate = useInvalidatePlan();
  return useMutation({
    mutationFn: (id: string) => planApi.removeIncome(id),
    onSuccess: invalidate,
  });
}
