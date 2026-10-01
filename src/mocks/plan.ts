import { toDateInputValue, toRfc3339 } from "@/lib/utils";
import type {
  FinancialStatus,
  PlanIncomeEntry,
  PlanResponse,
  PlanTarget,
  PlanWishlistItem,
} from "@/types/api";

/**
 * Dummy data for the proposed `GET /api/v1/plan`, served by the MSW
 * handler in mock mode only — never bundled into production.
 *
 * It tells the same story as the Beranda mock (src/mocks/home.ts): the
 * same payday and wishlist, and an allocation whose daily limit lands
 * exactly on Beranda's figure for each status (85.000 / 45.000 / 0).
 * No per-category budgets: everything day-to-day comes out of that one
 * daily limit.
 * The allocation is summed from its parts here, the way the backend
 * would, so the numbers on screen always add up.
 */

/** Same anchor as Beranda: payday is 27 days away. */
const DAYS_TO_PAYDAY = 27;

const SALARY = 3_500_000;

/** Bills, subscriptions, installments and debt payments this cycle. */
const BILLS_TOTAL = 2_374_990;

/** Stop adds an unplanned bill that tips the month over its income. */
const STOP_EXTRA_BILL = 600_000;

/** What sets the status apart: the side income and the main target. */
const BY_STATUS: Record<
  FinancialStatus,
  { freelance: number; primarySaved: number }
> = {
  safe: { freelance: 2_120_000, primarySaved: 2_480_000 },
  warning: { freelance: 1_040_000, primarySaved: 2_320_000 },
  stop: { freelance: 0, primarySaved: 2_200_000 },
};

function addDays(from: Date, days: number): Date {
  const date = new Date(from);
  date.setDate(date.getDate() + days);
  return date;
}

/** yyyy-mm, `months` after `from`'s month. */
function addMonths(from: Date, months: number): string {
  const date = new Date(from.getFullYear(), from.getMonth() + months, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function buildIncome(status: FinancialStatus, cycleStart: Date, now: Date) {
  const entries: PlanIncomeEntry[] = [
    {
      id: "income-salary",
      name: "Gaji",
      kind: "recurring",
      amount: SALARY,
      received_on: toDateInputValue(cycleStart),
      day_of_month: cycleStart.getDate(),
    },
  ];
  const { freelance } = BY_STATUS[status];
  if (freelance > 0) {
    entries.push({
      id: "income-freelance",
      name: "Freelance desain",
      kind: "one_off",
      amount: freelance,
      received_on: toDateInputValue(addDays(now, -2)),
      day_of_month: null,
    });
  }
  return {
    total: entries.reduce((sum, entry) => sum + entry.amount, 0),
    entries,
  };
}

function target(
  now: Date,
  fields: Omit<PlanTarget, "projected_month">
): PlanTarget {
  const monthsLeft = Math.ceil(
    Math.max(0, fields.goal - fields.saved) / fields.monthly_deposit
  );
  return { ...fields, projected_month: addMonths(now, monthsLeft) };
}

function buildTargets(status: FinancialStatus, now: Date): PlanTarget[] {
  return [
    target(now, {
      id: "target-bali",
      name: "Liburan Bali",
      kind: "goal",
      is_primary: true,
      saved: BY_STATUS[status].primarySaved,
      goal: 4_000_000,
      deadline: addMonths(now, 6),
      monthly_deposit: 400_000,
      months_covered: null,
    }),
    target(now, {
      id: "target-emergency",
      name: "Dana darurat",
      kind: "emergency",
      is_primary: false,
      saved: 3_300_000,
      goal: 9_000_000,
      deadline: null,
      monthly_deposit: 300_000,
      months_covered: 1.1,
    }),
    // Falls behind its deadline at this deposit — the late case.
    target(now, {
      id: "target-laptop",
      name: "Laptop kerja",
      kind: "goal",
      is_primary: false,
      saved: 1_200_000,
      goal: 8_000_000,
      deadline: addMonths(now, 9),
      monthly_deposit: 250_000,
      months_covered: null,
    }),
  ];
}

function buildWishlist(now: Date): PlanWishlistItem[] {
  const ago = (days: number) => toDateInputValue(addDays(now, -days));
  return [
    {
      id: "wish-running-shoes",
      name: "Sepatu lari",
      amount: 450_000,
      deferred_on: ago(7),
      verdict: "stop",
    },
    {
      id: "wish-headphones",
      name: "Headphone",
      amount: 799_000,
      deferred_on: ago(11),
      verdict: "stop",
    },
    {
      id: "wish-denim-jacket",
      name: "Jaket denim",
      amount: 350_000,
      deferred_on: ago(19),
      verdict: "warning",
    },
  ];
}

export function buildPlanMock(
  status: FinancialStatus = "safe",
  now: Date = new Date()
): PlanResponse {
  const nextPayday = addDays(now, DAYS_TO_PAYDAY);
  const cycleStart = new Date(
    nextPayday.getFullYear(),
    nextPayday.getMonth() - 1,
    nextPayday.getDate()
  );

  const income = buildIncome(status, cycleStart, now);
  const targets = buildTargets(status, now);

  const bills = BILLS_TOTAL + (status === "stop" ? STOP_EXTRA_BILL : 0);
  const savings = targets.reduce((sum, t) => sum + t.monthly_deposit, 0);
  const free = income.total - bills - savings;

  return {
    generated_at: toRfc3339(now),
    cycle_start: toDateInputValue(cycleStart),
    cycle_end: toDateInputValue(addDays(nextPayday, -1)),
    next_payday: toDateInputValue(nextPayday),
    days_to_payday: DAYS_TO_PAYDAY,
    income,
    allocation: {
      income: income.total,
      bills,
      savings,
      free,
      daily_limit: Math.max(0, Math.floor(free / DAYS_TO_PAYDAY)),
      status,
    },
    targets,
    wishlist: {
      items: buildWishlist(now),
      recheck_date: toDateInputValue(nextPayday),
    },
  };
}
