import { toDateInputValue, toRfc3339 } from "@/lib/utils";
import { billsTotalMock } from "@/mocks/bills";
import { cycleActuals } from "@/mocks/plan/actuals";
import {
  applyIncome,
  buildIncome,
  recordIncomeEdit,
  recordIncomeRemoval,
  resetIncomeMock,
} from "@/mocks/plan/income";
import { addDays, DAYS_TO_PAYDAY } from "@/mocks/calendar";
import { STOP_EXTRA_BILL } from "@/mocks/plan/story";
import {
  buildTargets,
  manualDeposits,
  resetTargetsMock,
} from "@/mocks/plan/targets";
import {
  buildWishlist,
  resetWishlistMock,
  storeWish,
} from "@/mocks/plan/wishlist";
import type {
  CreatePlanIncomeRequest,
  CreatePlanWishlistRequest,
  FinancialStatus,
  PlanIncomeEntry,
  PlanRebalance,
  PlanResponse,
  PlanWishlistItem,
  TransactionResponse,
} from "@/types/api";

export { addPlanIncomeMock } from "@/mocks/plan/income";
export { addPlanTargetMock, depositPlanTargetMock } from "@/mocks/plan/targets";

/**
 * Dummy data for the proposed `GET /api/v1/plan`, served by the MSW
 * handler in mock mode only — never bundled into production.
 *
 * It tells the same story as the Beranda mock (src/mocks/home.ts): the
 * same payday and wishlist, and an allocation whose daily limit lands
 * exactly on Beranda's figure for each status (85.000 / 45.000 / 0).
 * The parts live beside this file: income, savings, the wishlist, and
 * what Dompet really spent.
 */
export function buildPlanMock(
  status: FinancialStatus = "safe",
  now: Date = new Date(),
  /** Dompet: what really went out, against the plan. */
  transactions: TransactionResponse[] = []
): PlanResponse {
  const nextPayday = addDays(now, DAYS_TO_PAYDAY);
  const cycleStart = new Date(
    nextPayday.getFullYear(),
    nextPayday.getMonth() - 1,
    nextPayday.getDate()
  );

  const income = buildIncome(status, cycleStart, now);
  const targets = buildTargets(status, now);
  // Read from the bills list, so the money map always matches it.
  const bills = billsTotalMock(now) + (status === "stop" ? STOP_EXTRA_BILL : 0);
  const savings =
    targets.reduce((sum, t) => sum + t.monthly_deposit, 0) + manualDeposits();
  // Only income already received counts; what is still on its way is
  // shown apart and joins the daily limit when it lands.
  const received = income.entries
    .filter((entry) => entry.received)
    .reduce((sum, entry) => sum + entry.amount, 0);
  const free = received - bills - savings;

  const actual = cycleActuals(transactions, cycleStart, now);
  const remaining = free - actual.spent - actual.billsOver;
  // Re-worked every day: what is left from before today, spread over the
  // days still to go (today included), so today's figure holds all day.
  const dailyLimit = Math.max(
    0,
    Math.floor(
      (free - actual.spentBeforeToday - actual.billsOver) / DAYS_TO_PAYDAY
    )
  );

  return {
    generated_at: toRfc3339(now),
    cycle_start: toDateInputValue(cycleStart),
    cycle_end: toDateInputValue(addDays(nextPayday, -1)),
    next_payday: toDateInputValue(nextPayday),
    days_to_payday: DAYS_TO_PAYDAY,
    // What went out this cycle: the day-to-day plus the bills paid.
    income: { ...income, spent: actual.spent + actual.billsPaid },
    allocation: {
      income: received,
      income_pending: income.total - received,
      bills,
      savings,
      from_savings: 0,
      free,
      spent: actual.spent,
      bills_paid: actual.billsPaid,
      bills_paid_planned: actual.billsPaidPlanned,
      remaining,
      daily_limit: dailyLimit,
      // Money that ran out is a stop, whatever the plan looked like.
      status: remaining < 0 ? "stop" : status,
    },
    targets,
    wishlist: {
      items: buildWishlist(now),
      recheck_date: toDateInputValue(nextPayday),
    },
    rebalance: status === "stop" ? STOP_REBALANCE : null,
  };
}

/**
 * What the agent did in the stop story, as the backend would send it.
 * Static on purpose: the balancing itself is the backend's job (see
 * PlanRebalance for the rules it follows).
 */
const STOP_REBALANCE: PlanRebalance = {
  shortfall: 1_130_000,
  steps: [
    { kind: "wishlist_deferred", count: 1 },
    { kind: "savings_deposit_cut", target: "Liburan Bali", amount: 400_000 },
    { kind: "savings_deposit_cut", target: "Laptop kerja", amount: 250_000 },
    { kind: "savings_withdrawn", target: "Liburan Bali", amount: 300_000 },
  ],
  still_short: 180_000,
};

export function resetPlanMock() {
  resetIncomeMock();
  resetTargetsMock();
  resetWishlistMock();
}

export function addPlanWishMock(
  body: CreatePlanWishlistRequest,
  now: Date = new Date()
): PlanWishlistItem {
  const id = storeWish(body, now);
  return buildPlanMock("safe", now).wishlist.items.find((w) => w.id === id)!;
}

/** Null when there is no such entry. */
export function updatePlanIncomeMock(
  id: string,
  body: CreatePlanIncomeRequest
): PlanIncomeEntry | null {
  const current = buildPlanMock().income.entries.find((e) => e.id === id);
  if (!current) return null;
  recordIncomeEdit(id, body);
  return applyIncome(current, body);
}

/** False when there is no such entry. */
export function removePlanIncomeMock(id: string): boolean {
  const exists = buildPlanMock().income.entries.some((e) => e.id === id);
  if (exists) recordIncomeRemoval(id);
  return exists;
}
