/** Bills & debts (set up in Rencana). */

import type { Category } from "@/types/api/transactions";

// Draft shape for `GET /api/v1/bills` and `POST /api/v1/bills/:id/pay` —
// NOT in the backend contract yet. Until they ship, only mock mode serves
// them (src/mocks/bills.ts). Amounts are IDR; dates are local calendar
// dates (yyyy-mm-dd); months are yyyy-mm.

/** What a bill is; installments and debts also have a `Debt` record. */
export type BillKind = "bill" | "subscription" | "installment" | "debt";

export type BillRecurrence = "once" | "monthly" | "yearly";

/** One payment due in the current pay cycle. */
export interface Bill {
  id: string;
  /** The user's own wording, e.g. "Sewa kos". Not translated. */
  name: string;
  kind: BillKind;
  category: Category;
  amount: number;
  /** yyyy-mm-dd */
  due_date: string;
  recurrence: BillRecurrence;
  /** When it was paid; null while unpaid. yyyy-mm-dd. */
  paid_on: string | null;
  /**
   * PROPOSED. What the payment logged in Dompet really came to; null
   * while unpaid.
   */
  paid_amount: number | null;
  /** Installments and debts: this payment is `number` of `total`. */
  installment: { number: number; total: number } | null;
  /** The `Debt` this payment pays down, if any. */
  debt_id: string | null;
}

/** A loan being paid off in fixed monthly payments. */
export interface Debt {
  id: string;
  /** The user's own wording, e.g. "Paylater belanja online". */
  name: string;
  /** "installment" from a lender (paylater, store credit); "debt" to a person. */
  kind: "installment" | "debt";
  /** What was borrowed. */
  principal: number;
  monthly: number;
  tenor_months: number;
  /** Payments made so far. */
  paid_count: number;
  /** What is still owed. */
  remaining: number;
  /** Day of the month the payment is due. */
  due_day: number;
  /** When the last payment lands; yyyy-mm. */
  payoff_month: string;
  /** Late fee per month, in percent; null when there is none. */
  late_fee_percent: number | null;
}

export interface BillsResponse {
  /** The pay cycle the bills belong to; yyyy-mm-dd. */
  cycle_start: string;
  cycle_end: string;
  bills: Bill[];
  debts: Debt[];
}

/**
 * A bill or debt added by hand (proposed `POST /bills`, mock only).
 * "debt" also makes the `Debt` it pays down: `times_left` payments of
 * `amount`, the first on `due_date`.
 */
export interface CreateBillRequest {
  kind: "monthly" | "once" | "debt";
  name: string;
  amount: number;
  /** yyyy-mm-dd */
  due_date: string;
  /** Debt only: payments still to make, this one included. */
  times_left?: number;
}
