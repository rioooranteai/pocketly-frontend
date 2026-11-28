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
 * Body for POST /transactions and PUT /transactions/:id. `total_amount`
 * and `id` are computed by the server — never send them.
 */
export interface CreateTransactionRequest {
  description: string;
  /**
   * PROPOSED. The category the user picked; when left out, the server
   * picks one itself as before (AI for scans, keywords for manual).
   */
  category?: Category;
  /**
   * PROPOSED. The bill in Rencana this pays, picked by the user. The
   * bill turns paid with this amount; a transaction without one is
   * day-to-day spending.
   */
  bill_id?: string;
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
  /** PROPOSED. The bill in Rencana this paid, if any. */
  bill_id?: string | null;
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

// ============ Plan / Rencana Types (PROPOSED) ============
//
// Draft shape for a dedicated `GET /api/v1/plan` — NOT in the backend
// contract yet. Until it ships, only mock mode serves it (src/mocks/plan.ts).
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
  }[];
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
  /** Emergency fund only: how many months of spending `saved` covers. */
  months_covered: number | null;
}

/**
 * A new savings fund from "Tambah tabungan" (proposed endpoint, mock only).
 * The form works out `goal` and `monthly_deposit`, so what is saved is
 * exactly what the user saw in the preview.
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

// ============ Bills / Tagihan & utang (Rencana) Types (PROPOSED) ============
//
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

// ============ Assistant Types (PROPOSED) ============
//
// Draft shape for `POST /api/v1/assistant/chat` — NOT in the backend
// contract yet; only mock mode answers it (src/mocks/assistant.ts). The
// assistant reads the user's own plan and Dompet; it never moves money by
// itself — it asks first, and the user decides.

export type AssistantRole = "user" | "assistant";

/** "Aman dibeli?" — a purchase weighed against what is really left. */
export interface AssistantPurchaseCheck {
  /** The user's own wording, e.g. "Sepatu lari". */
  item: string;
  amount: number;
  verdict: FinancialStatus;
  /** Today's limit now, and what it becomes until payday if bought. */
  daily_limit_now: number;
  daily_limit_after: number;
  /** Plain reasons, shown only behind "Kenapa?". */
  reasons: string[];
}

export interface AssistantMessage {
  id: string;
  role: AssistantRole;
  text: string;
  /** RFC 3339 */
  created_at: string;
  purchase_check?: AssistantPurchaseCheck | null;
  /** Quick replies the user can tap to answer. */
  suggestions?: string[];
}

/** The conversation so far, oldest first; the last one is the new question. */
export interface AssistantChatRequest {
  messages: { role: AssistantRole; text: string }[];
}

// ─── Agent reports (proposed, mock only) ────────────────────────────────
// Pocketly runs the plan on its own: whenever something happens to the
// money it re-checks the plan, changes what needs changing, and reports
// back. The user is never asked to approve or undo — they read what
// changed and, if their reality is different, talk it through with
// Asisten, which adjusts the plan again.

/**
 * What set the agent off: something that moved money, or what the user
 * told Asisten about their reality (the agent re-plans from that too).
 */
export type AgentTrigger =
  | {
      kind: "expense" | "income" | "bill_paid" | "payday";
      /** The user's own wording, e.g. "Sepatu futsal". Not translated. */
      name: string;
      amount: number;
      /** RFC 3339 */
      occurred_at: string;
    }
  | {
      kind: "conversation";
      /** RFC 3339 */
      occurred_at: string;
    };

/** One thing the agent changed, as facts; the catalog words it. */
export type AgentChange =
  | { kind: "status"; from: FinancialStatus; to: FinancialStatus }
  | {
      /** What a fund holds, e.g. last cycle's leftover put into it. */
      kind: "savings_balance";
      /** The user's own wording. */
      target: string;
      from: number;
      to: number;
    }
  | { kind: "daily_limit"; from: number; to: number }
  | {
      kind: "wishlist_verdict";
      /** The user's own wording. */
      item: string;
      from: FinancialStatus;
      to: FinancialStatus;
    }
  | {
      kind: "savings_deposit";
      /** The user's own wording. */
      target: string;
      from: number;
      to: number;
    };

export interface AgentReport {
  id: string;
  /** RFC 3339 */
  created_at: string;
  trigger: AgentTrigger;
  changes: AgentChange[];
  /** Why, written by the agent in the user's language. */
  reason: string;
  read: boolean;
}

/**
 * `GET /agent/reports` — this cycle's reports, newest first. Unread ones
 * open as a modal; all of them stay readable in Asisten. The agent only
 * reports a meaningful change (status, a wishlist verdict, a savings
 * deposit); smaller ones are applied without a report.
 */
export interface AgentReportsResponse {
  reports: AgentReport[];
}

/** `POST /agent/reports/read` */
export interface MarkAgentReportsReadRequest {
  ids: string[];
}
