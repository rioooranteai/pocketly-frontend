/** Rencana: income, allocation, savings, wishlist and the agent's balancing. */

import type { FinancialStatus } from "@/types/api/common";

// Draft shape for a dedicated `GET /api/v1/plan` — NOT in the backend
// contract yet. Until it ships, only mock mode serves it (src/mocks/plan/).
// Like Beranda, the server sends facts and the catalog phrases them;
// names the user typed (an income source, a target, a wishlist item) are
// the exception. Amounts are IDR; dates are local calendar dates
// (yyyy-mm-dd); months are yyyy-mm.

/**
 * Where income comes from. The first group can be scheduled (the same
 * every month); the second is one-off extras. "other" fits both.
 */
export type IncomeSource =
  | "salary"
  | "allowance"
  | "scholarship"
  | "benefit"
  | "pension"
  | "rent"
  | "retainer"
  | "interest"
  | "side_job"
  | "dividend"
  | "capital_gain"
  | "freelance"
  | "bonus"
  | "gift"
  | "other";

/** Body of the proposed `POST /plan/income`. */
export interface CreatePlanIncomeRequest {
  /** "recurring" for a salary (needs `day_of_month`), else "one_off". */
  kind: "recurring" | "one_off";
  source: IncomeSource;
  name: string;
  amount: number;
  /** One-off: when it came in; yyyy-mm-dd. */
  received_on?: string;
  /** Recurring: the day of the month it lands on. */
  day_of_month?: number;
}

/** Money that came in this cycle, and whether it comes back every month. */
export interface PlanIncomeEntry {
  id: string;
  /** The user's own wording, e.g. "Freelance desain". Not translated. */
  name: string;
  /** "recurring" repeats every cycle (salary); "one_off" happened once. */
  kind: "recurring" | "one_off";
  source: IncomeSource;
  amount: number;
  /** False while a scheduled income is still expected this cycle. */
  received: boolean;
  /** When it came in — or, while not received, when it is due; yyyy-mm-dd. */
  received_on: string;
  /** Day of the month a recurring entry lands on; null for one-offs. */
  day_of_month: number | null;
}

export interface PlanIncome {
  /** Sum of `entries`. */
  total: number;
  /** The previous cycle's total, for the change line; 0 when there is none. */
  previous_total: number;
  /** The cycles before this one, oldest first (at most 11). */
  history: {
    cycle_start: string;
    total: number;
    /** `total` split into scheduled income and one-off extras. */
    scheduled: number;
    extra: number;
    /**
     * PROPOSED. Everything that went out in that cycle, from Dompet:
     * day-to-day spending plus bills paid. Savings deposits are not in it
     * (that money is still the user's).
     */
    spent: number;
  }[];
  /** PROPOSED. The same as `history[].spent`, for this cycle so far. */
  spent: number;
  entries: PlanIncomeEntry[];
}

/**
 * How this cycle's income is spoken for, in the order the daily
 * allowance formula takes it apart:
 * `daily_limit = (income − bills − savings) ÷ days_to_payday`.
 * There are no per-category budgets: every day-to-day purchase — food,
 * transport, anything — comes out of the one daily allowance.
 */
export interface PlanAllocation {
  /** Income already received — the only income the daily limit counts. */
  income: number;
  /**
   * Scheduled income still on its way this cycle. Not counted until it
   * lands, so nobody spends money they don't have yet.
   */
  income_pending: number;
  /** Bills, subscriptions, installments and debt payments due this cycle. */
  bills: number;
  /** This cycle's deposits into savings targets. */
  savings: number;
  /**
   * PROPOSED. Taken back out of savings by the agent this cycle to cover
   * spending past the plan (see PlanResponse.rebalance); 0 otherwise.
   * Not income: it is money the user already had.
   */
  from_savings: number;
  /**
   * What is left for the day-to-day: `income + from_savings − bills −
   * savings`; negative when over-committed.
   */
  free: number;
  /**
   * PROPOSED. Day-to-day spending logged in Dompet this cycle (every
   * transaction not paying a bill).
   */
  spent: number;
  /**
   * PROPOSED. What the bills paid so far really cost, from Dompet — may
   * differ from what was planned for them.
   */
  bills_paid: number;
  /** PROPOSED. What the paid bills were planned at. */
  bills_paid_planned: number;
  /**
   * PROPOSED. Really left for the day-to-day until payday: `free` minus
   * `spent`, minus whatever the paid bills cost beyond their plan (plus
   * what they came in under). Negative means the money ran out.
   */
  remaining: number;
  /**
   * Re-worked every day from what is really left: (`free` − spending
   * before today − bills over plan) ÷ days to payday. Overspending
   * yesterday lowers today; saving raises it.
   */
  daily_limit: number;
  /** Same three bands as Beranda. */
  status: FinancialStatus;
}

export interface PlanTarget {
  id: string;
  /** The user's own wording, e.g. "Liburan Bali". Not translated. */
  name: string;
  /** "emergency" is the emergency fund: no deadline, sized in months. */
  kind: "goal" | "emergency";
  /** The one Beranda shows as "Target tabungan". */
  is_primary: boolean;
  saved: number;
  goal: number;
  /** yyyy-mm; null when there is none (the seeded emergency fund). */
  deadline: string | null;
  monthly_deposit: number;
  /** When the goal is reached at the current deposit; yyyy-mm. */
  projected_month: string;
  /**
   * PROPOSED. The monthly deposit that would still make the deadline, when
   * the current one won't; null when it is on track or has no deadline.
   */
  required_monthly_deposit: number | null;
  /** Emergency fund only: how many months of spending `saved` covers. */
  months_covered: number | null;
}

/**
 * A new savings fund from "Tambah tabungan" (proposed endpoint, mock only).
 * `monthly_deposit` is the one `POST /plan/preview` showed the user, so
 * what is saved is exactly what they saw.
 */
export interface CreatePlanTargetRequest {
  kind: PlanTarget["kind"];
  name: string;
  goal: number;
  /** Already put aside before the fund was made; 0 when nothing. */
  saved: number;
  /** yyyy-mm the fund should be full by. */
  deadline: string;
  monthly_deposit: number;
  /** Emergency fund only: a month of spending, to size it in months. */
  monthly_expense?: number;
  /** Set when a wishlist item becomes this fund; the item leaves the list. */
  from_wishlist_id?: string;
}

/** Money put into a savings fund (proposed endpoint, mock only). */
export interface CreatePlanDepositRequest {
  amount: number;
}

/** A thing put on the wishlist by hand (proposed endpoint, mock only). */
export interface CreatePlanWishlistRequest {
  name: string;
  amount: number;
  /** The product photo as a data URL; null without one. */
  image_url: string | null;
}

/** Something the assistant talked the user out of buying, for now. */
export interface PlanWishlistItem {
  id: string;
  /** The user's own wording, e.g. "Sepatu lari". Not translated. */
  name: string;
  amount: number;
  /** yyyy-mm-dd */
  deferred_on: string;
  /** The assistant's verdict at the time. */
  verdict: FinancialStatus;
  /** Product photo the user added; null shows the verdict-tinted panel. */
  image_url: string | null;
}

export interface PlanResponse {
  /** RFC 3339 */
  generated_at: string;
  /** The pay cycle the plan covers; yyyy-mm-dd. */
  cycle_start: string;
  cycle_end: string;
  next_payday: string;
  days_to_payday: number;
  income: PlanIncome;
  allocation: PlanAllocation;
  targets: PlanTarget[];
  wishlist: {
    items: PlanWishlistItem[];
    /** When every item is checked again — the next payday. */
    recheck_date: string;
  };
  /**
   * PROPOSED. What the agent already did this cycle because Dompet spent
   * past the plan; null when nothing needed balancing.
   */
  rebalance: PlanRebalance | null;
}

/**
 * The agent's balancing, taken in its fixed order of priority: defer the
 * wishlist, cut this cycle's deposits into ordinary funds, then take from
 * what those funds hold (the daily limit follows from what is left).
 * Bills, installments and the emergency fund are never touched without
 * talking it through, so what is still missing after that is reported.
 */
export interface PlanRebalance {
  /** How far spending went past the plan, before the agent stepped in. */
  shortfall: number;
  /** In the order they were taken. */
  steps: PlanRebalanceStep[];
  /** Still missing after every step the agent may take alone; 0 when covered. */
  still_short: number;
}

export type PlanRebalanceStep =
  | { kind: "wishlist_deferred"; count: number }
  /** `target` is the user's own wording. */
  | { kind: "savings_deposit_cut"; target: string; amount: number }
  | { kind: "savings_withdrawn"; target: string; amount: number };

/**
 * PROPOSED `POST /plan/preview`: what a change would do to the plan before
 * it is saved — the backend works it out, nothing is stored. One kind per
 * form that shows it.
 */
export type PlanPreviewRequest =
  /** A new savings fund: the deposit it needs, and what that leaves. */
  | { kind: "savings_target"; goal: number; saved: number; deadline: string }
  /** Money put into a fund now, from this cycle's cash. */
  | { kind: "deposit"; target_id: string; amount: number }
  /** A new bill or debt payment due this cycle. */
  | { kind: "bill"; amount: number }
  /** Buying something today (a wish). */
  | { kind: "purchase"; amount: number };

export interface PlanPreviewResponse {
  /** `savings_target` only: the monthly deposit that reaches the goal. */
  monthly_deposit: number | null;
  daily_limit_now: number;
  /** The daily limit until payday once the change is made; never below 0. */
  daily_limit_after: number;
}
