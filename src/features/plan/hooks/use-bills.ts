import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { billsApi } from "@/features/plan/api";
import { billKeys, planKeys } from "@/features/plan/query-keys";
import type { CreateBillRequest } from "@/types/api";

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
    // A payment touches every page: the bill, the plan's cash, Beranda and
    // the new transaction in Arus Kas — so refresh everything.
    onSettled: () => queryClient.invalidateQueries(),
    onError: (error) => toast.error(error.message),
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
