/** Beranda. */

import type { FinancialStatus, FinancialStatusLevel } from "@/types/api/common";
import type { Category } from "@/types/api/transactions";

// Draft shape for a dedicated `GET /api/v1/home` — NOT in the backend
// contract yet. Until it ships, only mock mode serves it (src/mocks/home.ts).
// Amounts are IDR; dates are local calendar dates (yyyy-mm-dd).
//
// Nothing here carries a ready-made sentence: the UI is bilingual, so the
// server sends facts and the catalog phrases them. Names that come from
// the user's own data (a bill, a wishlist item) are the exception.

/** Why today's allowance looks the way it does. */
export type AllowanceReason =
  | { kind: "all_covered" }
  | { kind: "bill_due"; bill_name: string; amount: number; due_date: string }
  | {
      kind: "shortfall";
      bill_name: string;
      shortfall: number;
      due_date: string;
    };

export interface HomeAllowance {
  status: FinancialStatus;
  level: FinancialStatusLevel;
  /**
   * Safe to spend today: income this month, minus unpaid bills, savings
   * deposits and money already budgeted, divided by the days left until
   * payday. Money that is spoken for is never counted here.
   */
  daily_limit: number;
  /** Spent today. May exceed `daily_limit` — the day went over. */
  spent_today: number;
  reason: AllowanceReason;
}

export interface HomeHealth {
  /** 0–100. */
  score: number;
  /** Change against last month, in points; negative means it fell. */
  score_delta: number;
  /** Days until the next payday. */
  days_to_payday: number;
  /** Consecutive days, ending today, that stayed inside the allowance. */
  days_within_limit: number;
  /**
   * All savings funds together, 0–100: everything saved ÷ every goal,
   * the same funds Rencana lists.
   */
  savings_progress: number;
}

export interface HomeBill {
  id: string;
  /** The user's own wording, e.g. "Sewa kos". Not translated. */
  name: string;
  category: Category;
  amount: number;
  /** yyyy-mm-dd */
  due_date: string;
}

/**
 * One category and what went to it this month, summed from the user's
 * transactions. There are no per-category caps: it only says where the
 * money went.
 */
export interface HomeCategorySpend {
  category: Category;
  amount: number;
  /** How many transactions it was spread over. */
  count: number;
  /** Share of the month's spending, whole percent. */
  share: number;
}

/** A spending habit worth flagging before it costs the user money. */
export interface HomePattern {
  /** What is being bought, from the user's own items, e.g. "Jajan kopi". */
  item: string;
  category: Category;
  /** How much higher than usual, in percent. */
  increase_percent: number;
  /** This period's spend on it. */
  current_amount: number;
  /** What the user normally spends over the same span. */
  usual_amount: number;
  /**
   * What it costs on top of usual if it keeps up until payday:
   * (current − usual) per week × weeks left.
   */
  extra_until_payday: number;
  /** The daily limit if it keeps up: that extra spread over the days left. */
  daily_limit_after: number;
  /** Word to search Dompet for, to list these purchases, e.g. "kopi". */
  query: string;
}

/** Something the user chose not to buy yet, parked until payday. */
export interface HomeWishlistItem {
  id: string;
  /** The user's own wording, e.g. "Sepatu lari". Not translated. */
  name: string;
  amount: number;
  /** When Pocketly checks it again — usually payday; yyyy-mm-dd. */
  recheck_date: string;
}

export interface HomeWishlist {
  /** How many items are waiting, including `next`. */
  total: number;
  /** The one the card shows, or null when the list is empty. */
  next: HomeWishlistItem | null;
}

export interface HomeResponse {
  /** RFC 3339 */
  generated_at: string;
  allowance: HomeAllowance;
  health: HomeHealth;
  /** Soonest first, at most 4. */
  upcoming_bills: HomeBill[];
  /** This month's biggest categories by spend, highest first, at most 3. */
  top_categories: HomeCategorySpend[];
  /** The strongest pattern found, or null when nothing stands out. */
  pattern: HomePattern | null;
  wishlist: HomeWishlist;
  balance: HomeBalance;
}

/**
 * PROPOSED. The money the user should have on hand right now, so they can
 * check it against their real balance and catch spending never logged.
 */
export interface HomeBalance {
  /**
   * Income received − bills paid − savings set aside − spending logged
   * this cycle. Money moved to savings is not counted as on hand.
   */
  expected: number;
  /**
   * When the user last logged a transaction themselves (manual or scan),
   * RFC 3339; null when none. Routine income the system adds on payday
   * does not count, or the "Update catatan" reminder goes quiet right on
   * the day spending usually picks up.
   */
  last_logged_at: string | null;
  /** The last check; null when the user has never checked. */
  last_check: {
    /** RFC 3339 */
    checked_at: string;
    /** The real balance the user typed in. */
    actual: number;
  } | null;
}

/** "Cocokkan saldo" (proposed `POST /home/balance`, mock only). */
export interface CheckBalanceRequest {
  actual: number;
  /**
   * When the real balance is lower: log the gap as one "Lainnya" expense,
   * so the records match the money again.
   */
  record_difference: boolean;
}
