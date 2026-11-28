import type { Bill } from "@/types/api";

export interface BillGroups {
  /** Still to pay, by due date — late ones come first on their own. */
  open: Bill[];
  /** Paid, most recent first. */
  paid: Bill[];
}

export function groupBills(bills: Bill[]): BillGroups {
  return {
    open: bills
      .filter((b) => b.paid_on === null)
      .sort((a, b) => a.due_date.localeCompare(b.due_date)),
    paid: bills
      .filter((b) => b.paid_on !== null)
      .sort((a, b) => (b.paid_on ?? "").localeCompare(a.paid_on ?? "")),
  };
}

export function unpaidTotal(bills: Bill[]): number {
  return bills
    .filter((b) => b.paid_on === null)
    .reduce((sum, b) => sum + b.amount, 0);
}
