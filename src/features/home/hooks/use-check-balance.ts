import { useMutation, useQueryClient } from "@tanstack/react-query";

import { homeApi } from "@/features/home/api";
import type { CheckBalanceRequest } from "@/types/api";

/**
 * Saves a balance check. Logging the gap adds a transaction, which moves
 * Beranda, Arus Kas and the plan — so everything is refreshed.
 */
export function useCheckBalance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CheckBalanceRequest) => homeApi.checkBalance(data),
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
