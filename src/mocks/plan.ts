import { toDateInputValue, toRfc3339 } from "@/lib/utils";
import type {
  CreatePlanIncomeRequest,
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

const SALARY = 2_500_000;

/** A second scheduled income, still on its way this cycle. */
const ALLOWANCE = 1_000_000;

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

/**
 * Changes made through the forms, kept in memory until reload: entries
 * added, edits by id (seed entries included) and ids deleted.
 */
const added: PlanIncomeEntry[] = [];
const edited = new Map<string, CreatePlanIncomeRequest>();
const removed = new Set<string>();

export function resetPlanMock() {
  added.length = 0;
  edited.clear();
  removed.clear();
}

/** An entry with a form's values laid over it. */
function applyIncome(
  entry: PlanIncomeEntry,
  body: CreatePlanIncomeRequest
): PlanIncomeEntry {
  const recurring = body.kind === "recurring";
  return {
    ...entry,
    name: body.name,
    kind: body.kind,
    source: body.source,
    amount: body.amount,
    received_on: body.received_on ?? entry.received_on,
    day_of_month: recurring
      ? (body.day_of_month ?? entry.day_of_month ?? 1)
      : null,
  };
}

export function addPlanIncomeMock(
  body: CreatePlanIncomeRequest,
  now: Date = new Date()
): PlanIncomeEntry {
  const entry = applyIncome(
    {
      id: `income-added-${added.length + 1}`,
      name: "",
      kind: body.kind,
      source: body.source,
      amount: 0,
      received: true,
      received_on: toDateInputValue(now),
      day_of_month: now.getDate(),
    },
    body
  );
  added.push(entry);
  return entry;
}

/** Null when there is no such entry. */
export function updatePlanIncomeMock(
  id: string,
  body: CreatePlanIncomeRequest
): PlanIncomeEntry | null {
  const current = buildPlanMock().income.entries.find((e) => e.id === id);
  if (!current) return null;
  edited.set(id, body);
  return applyIncome(current, body);
}

/** False when there is no such entry. */
export function removePlanIncomeMock(id: string): boolean {
  const exists = buildPlanMock().income.entries.some((e) => e.id === id);
  if (exists) removed.add(id);
  return exists;
}

/** Last cycle's income: the seed data is 8% up on it (safe, warning). */
const PREVIOUS_INCOME: Record<FinancialStatus, number> = {
  safe: 5_200_000,
  warning: 4_200_000,
  stop: 4_100_000,
};

/** Eleven earlier cycles relative to the last one (the last factor is 1). */
const HISTORY_SHAPE = [
  0.72, 0.78, 0.7, 0.83, 0.9, 0.76, 0.86, 0.94, 0.81, 1.05, 1,
];

/** Scheduled income in those cycles: a raise, then the allowance starts. */
const HISTORY_SCHEDULED = [
  2_000_000, 2_000_000, 2_000_000, 2_200_000, 2_200_000, 2_200_000, 2_200_000,
  2_200_000, 2_500_000, 2_500_000, 3_500_000,
];

function buildIncome(status: FinancialStatus, cycleStart: Date, now: Date) {
  const entries: PlanIncomeEntry[] = [
    {
      id: "income-salary",
      name: "Gaji",
      kind: "recurring",
      source: "salary",
      amount: SALARY,
      received: true,
      received_on: toDateInputValue(cycleStart),
      day_of_month: cycleStart.getDate(),
    },
    {
      id: "income-allowance",
      name: "Kiriman orang tua",
      kind: "recurring",
      source: "allowance",
      amount: ALLOWANCE,
      received: false,
      received_on: toDateInputValue(addDays(now, 5)),
      day_of_month: addDays(now, 5).getDate(),
    },
  ];
  const { freelance } = BY_STATUS[status];
  if (freelance > 0) {
    entries.push({
      id: "income-freelance",
      name: "Freelance desain",
      kind: "one_off",
      source: "freelance",
      amount: freelance,
      received: true,
      received_on: toDateInputValue(addDays(now, -2)),
      day_of_month: null,
    });
  }
  entries.push(...added);
  const current = entries
    .filter((entry) => !removed.has(entry.id))
    .map((entry) => {
      const edit = edited.get(entry.id);
      return edit ? applyIncome(entry, edit) : entry;
    });
  return {
    total: current.reduce((sum, entry) => sum + entry.amount, 0),
    previous_total: PREVIOUS_INCOME[status],
    history: HISTORY_SHAPE.map((factor, i) => {
      const start = new Date(cycleStart);
      start.setMonth(start.getMonth() - (HISTORY_SHAPE.length - i));
      const total =
        Math.round((PREVIOUS_INCOME[status] * factor) / 1000) * 1000;
      const scheduled = Math.min(total, HISTORY_SCHEDULED[i]);
      return {
        cycle_start: toDateInputValue(start),
        total,
        scheduled,
        extra: total - scheduled,
      };
    }),
    entries: current,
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
      image_url: null,
    },
    {
      id: "wish-headphones",
      name: "Headphone",
      amount: 799_000,
      deferred_on: ago(11),
      verdict: "stop",
      image_url: null,
    },
    {
      id: "wish-denim-jacket",
      name: "Jaket denim",
      amount: 350_000,
      deferred_on: ago(19),
      verdict: "warning",
      image_url: null,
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
