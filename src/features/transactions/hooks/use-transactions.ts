import { useQuery } from "@tanstack/react-query";
import { transactionsApi } from "@/features/transactions/api";
import {
  billListKey,
  transactionKeys,
} from "@/features/transactions/query-keys";

export function useTransactions() {
  return useQuery({
    queryKey: transactionKeys.lists(),
    queryFn: ({ signal }) => transactionsApi.list(signal),
  });
}

/** Bills still unpaid this cycle — what a payment can be logged against. */
export function useOpenBills() {
  return useQuery({
    queryKey: billListKey,
    queryFn: ({ signal }) => transactionsApi.bills(signal),
    select: (data) => data.bills.filter((bill) => bill.paid_on === null),
  });
}
