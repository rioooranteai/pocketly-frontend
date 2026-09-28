import { useQuery } from "@tanstack/react-query";
import { transactionsApi } from "@/features/transactions/api";
import { transactionKeys } from "@/features/transactions/query-keys";

export function useTransactions() {
  return useQuery({
    queryKey: transactionKeys.lists(),
    queryFn: ({ signal }) => transactionsApi.list(signal),
  });
}
