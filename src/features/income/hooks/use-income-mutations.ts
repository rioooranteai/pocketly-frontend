import { useMutation } from "@tanstack/react-query";

import { incomeApi } from "@/features/income/api";
import { useInvalidatePlan } from "@/lib/plan-query";
import type { CreatePlanIncomeRequest } from "@/types/api";

/** Every income write moves the plan's totals — refresh all of it. */
export function useAddIncome() {
  const invalidate = useInvalidatePlan();
  return useMutation({
    mutationFn: (data: CreatePlanIncomeRequest) => incomeApi.add(data),
    onSuccess: invalidate,
  });
}

export function useUpdateIncome() {
  const invalidate = useInvalidatePlan();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreatePlanIncomeRequest }) =>
      incomeApi.update(id, data),
    onSuccess: invalidate,
  });
}

export function useDeleteIncome() {
  const invalidate = useInvalidatePlan();
  return useMutation({
    mutationFn: (id: string) => incomeApi.remove(id),
    onSuccess: invalidate,
  });
}
