import type { Bill, BillKind } from "@/types/api";

export const BILL_KINDS: BillKind[] = [
  "bill",
  "subscription",
  "installment",
  "debt",
];

export type BillKindFilter = BillKind | "all";

/** Local calendar date from `yyyy-mm-dd` — never UTC, which shifts the day. */
export function toLocalDate(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

/** Whole calendar days from today to `date`: 0 today, negative past. */
export function daysUntil(date: string, today: Date = new Date()): number {
  const start = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  return Math.round(
    (toLocalDate(date).getTime() - start.getTime()) / 86_400_000
  );
}

export interface BillGroups {
  overdue: Bill[];
  unpaid: Bill[];
  paid: Bill[];
}

/**
 * The list's three groups: unpaid and past due first, then unpaid by
 * due date, then paid (most recent first).
 */
export function groupBills(
  bills: Bill[],
  today: Date = new Date()
): BillGroups {
  const byDue = (a: Bill, b: Bill) => a.due_date.localeCompare(b.due_date);
  const open = bills.filter((b) => b.paid_on === null).sort(byDue);
  return {
    overdue: open.filter((b) => daysUntil(b.due_date, today) < 0),
    unpaid: open.filter((b) => daysUntil(b.due_date, today) >= 0),
    paid: bills
      .filter((b) => b.paid_on !== null)
      .sort((a, b) => (b.paid_on ?? "").localeCompare(a.paid_on ?? "")),
  };
}

/** How many bills of each kind — for the filter chips. */
export function countByKind(bills: Bill[]): Record<BillKindFilter, number> {
  const counts = {
    all: bills.length,
    bill: 0,
    subscription: 0,
    installment: 0,
    debt: 0,
  };
  for (const bill of bills) counts[bill.kind] += 1;
  return counts;
}

export function unpaidTotal(bills: Bill[]): number {
  return bills
    .filter((b) => b.paid_on === null)
    .reduce((sum, b) => sum + b.amount, 0);
}
