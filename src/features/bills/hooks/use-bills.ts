import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { billsApi } from "@/features/bills/api";
import { billKeys } from "@/features/bills/query-keys";
import { planKeys } from "@/lib/plan-query";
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
