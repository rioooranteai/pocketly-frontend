import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { billsApi } from "@/features/plan/api";
import { billKeys, planKeys } from "@/features/plan/query-keys";

export function useBills() {
  return useQuery({
    queryKey: billKeys.list(),
    queryFn: ({ signal }) => billsApi.list(signal),
  });
}

/** "Tandai dibayar": marks a bill paid, then refreshes bills and debts. */
export function usePayBill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => billsApi.pay(id),
    // Paying a bill moves the plan's cash too.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: billKeys.all }),
        queryClient.invalidateQueries({ queryKey: planKeys.all }),
      ]),
    onError: (error) => toast.error(error.message),
  });
}
