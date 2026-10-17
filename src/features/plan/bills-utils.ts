import type { Bill } from "@/types/api";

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
