import { toDateInputValue } from "@/lib/utils";

/**
 * The dummy calendar every mock shares, so Beranda, Rencana, the bills
 * and the agent tell one story: dates are relative to "now", and payday
 * is always the same number of days away.
 */

/** Payday is the anchor for "how long must this money last". */
export const DAYS_TO_PAYDAY = 27;

export function addDays(from: Date, days: number): Date {
  const date = new Date(from);
  date.setDate(date.getDate() + days);
  return date;
}

/** `addDays` as a local calendar date, yyyy-mm-dd. */
export function dayIn(from: Date, days: number): string {
  return toDateInputValue(addDays(from, days));
}

/** yyyy-mm, `months` after `from`'s month. */
export function addMonths(from: Date, months: number): string {
  const date = new Date(from.getFullYear(), from.getMonth() + months, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}
