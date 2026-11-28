import { toDateInputValue } from "@/lib/utils";
import { buildBillsMock } from "@/mocks/bills";
import type { TransactionResponse } from "@/types/api";

/**
 * What really happened this cycle, from Dompet. A payment tied to a bill
 * is the bill's; everything else is day-to-day spending. A bill that cost
 * more than planned comes out of the day-to-day too (`billsOver`).
 */
export function cycleActuals(
  transactions: TransactionResponse[],
  cycleStart: Date,
  now: Date
) {
  const today = toDateInputValue(now);
  const dayToDay = transactions.filter(
    (tx) =>
      !tx.bill_id &&
      toDateInputValue(new Date(tx.date)) >= toDateInputValue(cycleStart)
  );
  const sum = (list: TransactionResponse[]) =>
    list.reduce((total, tx) => total + tx.total_amount, 0);

  const paidBills = buildBillsMock(now).bills.filter(
    (bill) => bill.paid_on !== null
  );
  const billsPaid = paidBills.reduce(
    (total, bill) => total + (bill.paid_amount ?? bill.amount),
    0
  );
  const billsPaidPlanned = paidBills.reduce(
    (total, bill) => total + bill.amount,
    0
  );

  return {
    spent: sum(dayToDay),
    spentBeforeToday: sum(
      dayToDay.filter((tx) => toDateInputValue(new Date(tx.date)) < today)
    ),
    billsPaid,
    billsPaidPlanned,
    billsOver: billsPaid - billsPaidPlanned,
  };
}
