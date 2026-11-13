import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { billsApi } from "@/features/plan/api";
import { billKeys, planKeys } from "@/features/plan/query-keys";
import type { CreateBillRequest } from "@/types/api";

export function useBills() {
  return useQuery({
    queryKey: billKeys.list(),
    queryFn: ({ signal }) => billsApi.list(signal),
  });
}

/** Adds a bill or a debt; the plan's cash moves with it. */
export function useAddBill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBillRequest) => billsApi.add(data),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: billKeys.all }),
        queryClient.invalidateQueries({ queryKey: planKeys.all }),
      ]),
  });
}
