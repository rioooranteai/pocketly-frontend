import { useMutation, useQueryClient } from "@tanstack/react-query";

import { planApi } from "@/features/plan/api";
import type { ClosePlanCycleRequest } from "@/types/api";

/** Closes last cycle; savings, the plan and Beranda all move with it. */
export function useCloseCycle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ClosePlanCycleRequest) => planApi.closeCycle(data),
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
