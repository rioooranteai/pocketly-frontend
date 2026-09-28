/**
 * API Type Definitions
 * Source of truth: the backend's docs/api-contract.md (API v1).
 */

import type { TRANSACTION_CATEGORIES } from "@/lib/constants";

// ============ Common ============

/** Body of every JSON error response (except unknown routes: plain text). */
export interface ApiErrorBody {
  error: string;
}

// ============ Auth Types ============

export interface AuthRegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthLoginRequest {
  email: string;
  password: string;
}

/** Returned by /register and /login — NOT wrapped in `data`. */
export interface AuthResponse {
  name: string;
  email: string;
  token: string;
}

/** What the client keeps about the signed-in user (from AuthResponse). */
export interface User {
  name: string;
  email: string;
}

// ============ Transaction Types ============

export type Category = (typeof TRANSACTION_CATEGORIES)[number];

export interface TransactionItem {
  name: string;
  /** Integer, >= 0. */
  quantity: number;
  /** Unit price, >= 0. */
  price: number;
}

/**
 * Body for POST /transactions and PUT /transactions/:id. `category`,
 * `total_amount` and `id` are computed by the server — never send them.
 */
export interface CreateTransactionRequest {
  description: string;
  /** Full RFC 3339 with time and offset; a bare date is rejected. */
  date: string;
  /** At least one; PUT replaces the whole list. */
  items: TransactionItem[];
}

export type UpdateTransactionRequest = CreateTransactionRequest;

export interface TransactionResponse {
  id: string;
  description: string;
  category: Category;
  total_amount: number;
  /** RFC 3339, in the offset it was sent with (scans: UTC). */
  date: string;
  /** Items carry no id of their own. */
  items: TransactionItem[];
}

// ============ Dashboard Types (PROPOSED) ============
//
// Draft shape for a dedicated `GET /api/v1/dashboard` — NOT in the backend
// contract yet. Until it ships, only mock mode serves it (src/mocks/dashboard.ts).
// Update these when the contract lands.
// All amounts are expenses in IDR, aggregated in the user's timezone.

export interface DashboardSummary {
  /** Spending from the 1st of this month up to now. */
  month_total: number;
  /** Last month over the same number of days, for a fair comparison. */
  previous_month_to_date_total: number;
  transaction_count: number;
  /** month_total / days elapsed this month. */
  daily_average: number;
  /** Days this month with at least one transaction. */
  active_days: number;
  /** Consecutive days, ending today, with at least one transaction. */
  current_streak: number;
}

/** Nested spending scopes: today ⊂ this week ⊂ this month ⊂ this year. */
export interface DashboardScopes {
  year: number;
  month: number;
  /** Monday of this week up to now. */
  week: number;
  today: number;
}

export interface MonthlyTotal {
  /** yyyy-mm */
  month: string;
  total: number;
}

export interface DailyTotal {
  /** yyyy-mm-dd, local calendar date. */
  date: string;
  total: number;
  count: number;
}

export interface CategoryTotal {
  category: Category;
  total: number;
  count: number;
}

export interface TopItem {
  name: string;
  /** Sum of item quantities this month. */
  quantity: number;
  total: number;
  /** How many transactions contained the item. */
  transaction_count: number;
}

export interface DashboardResponse {
  /** RFC 3339 */
  generated_at: string;
  summary: DashboardSummary;
  scopes: DashboardScopes;
  /** Last 12 months, oldest first; the current month is partial. */
  monthly_trend: MonthlyTotal[];
  /** Last 35 days, oldest first, ending today; empty days included as 0. */
  daily: DailyTotal[];
  /** This month, highest total first. */
  categories: CategoryTotal[];
  /** This month, highest total first, at most 5. */
  top_items: TopItem[];
}

// ============ Home / Beranda Types (PROPOSED) ============
//
// Draft shape for a dedicated `GET /api/v1/home` — NOT in the backend
// contract yet. Until it ships, only mock mode serves it (src/mocks/home.ts).
// Amounts are IDR; dates are local calendar dates (yyyy-mm-dd).
//
// Nothing here carries a ready-made sentence: the UI is bilingual, so the
// server sends facts and the catalog phrases them. Names that come from
// the user's own data (a bill, a wishlist item) are the exception.

/** The colour band of the whole screen: Aman / Waspada / Stop. */
export type FinancialStatus = "safe" | "warning" | "stop";

/**
 * The finer step inside a band; picks the banner's wording. Two steps
 * share the safe band and two share the stop band, so the colour stays
 * a three-step scale while the sentence can be more precise.
 */
export type FinancialStatusLevel =
  | "healthy" // safe  — nothing is squeezing the day
  | "enough" // safe  — covered, but only just, until payday
  | "tight" // warn  — money is thinning out
  | "short" // stop  — not enough to reach payday
  | "empty"; // stop  — balance is gone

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
  /** Progress on the main savings target, 0–100. */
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

/** One budget envelope and how much of it is gone this month. */
export interface HomeBudgetUsage {
  category: Category;
  spent: number;
  /** The month's cap for this category. */
  limit: number;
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
  /** Budget that runs dry if this keeps up. */
  projected_budget: Category;
  /** When that budget would run dry; yyyy-mm-dd. */
  projected_empty_date: string;
  /** Weekly cap the card offers to set. */
  suggested_limit: number;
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
  /** This month's biggest budgets by spend, highest first, at most 3. */
  top_budgets: HomeBudgetUsage[];
  /** The strongest pattern found, or null when nothing stands out. */
  pattern: HomePattern | null;
  wishlist: HomeWishlist;
}
