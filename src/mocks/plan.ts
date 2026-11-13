import { toDateInputValue, toRfc3339 } from "@/lib/utils";
import { billsTotalMock, buildBillsMock } from "@/mocks/bills";
import type {
  CreatePlanIncomeRequest,
  CreatePlanTargetRequest,
  CreatePlanWishlistRequest,
  FinancialStatus,
  PlanIncomeEntry,
  PlanResponse,
  PlanTarget,
  PlanWishlistItem,
  TransactionResponse,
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

/** Stop adds an unplanned bill that tips the month over its income. */
const STOP_EXTRA_BILL = 600_000;

/** What sets the status apart: the side income and the main target. */
const BY_STATUS: Record<
  FinancialStatus,
  { freelance: number; primarySaved: number }
> = {
  safe: { freelance: 3_120_000, primarySaved: 2_480_000 },
  warning: { freelance: 2_040_000, primarySaved: 2_320_000 },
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

/** Savings funds added, deposits by fund id, wishes added and removed. */
type StoredTarget = Omit<PlanTarget, "projected_month" | "months_covered">;
const addedTargets: StoredTarget[] = [];
const deposits = new Map<string, number>();
/**
 * Last cycle's leftover put into a fund on closing: it adds to what is
 * saved but, being last cycle's money, takes nothing from this one.
 */
const carried = new Map<string, number>();
/**
 * Money taken back out of a fund to cover a shortfall: it leaves the fund
 * and joins this cycle's cash.
 */
const withdrawals = new Map<string, number>();
/** Whether the cycle that just ended has been closed. */
let cycleClosed = false;
/** Leftover kept as money for this cycle instead of going to a fund. */
let leftoverKept = 0;
/** What last cycle left over, in the dummy story. */
const LAST_CYCLE_LEFTOVER = 230_000;
/** A month of spending per emergency fund, to size it in months. */
const monthlyExpenses = new Map<string, number>([
  ["target-emergency", 3_000_000],
]);
const addedWishes: Omit<PlanWishlistItem, "verdict">[] = [];
const removedWishes = new Set<string>();

export function resetPlanMock() {
  added.length = 0;
  edited.clear();
  removed.clear();
  addedTargets.length = 0;
  deposits.clear();
  monthlyExpenses.clear();
  monthlyExpenses.set("target-emergency", 3_000_000);
  addedWishes.length = 0;
  removedWishes.clear();
  carried.clear();
  withdrawals.clear();
  cycleClosed = false;
  leftoverKept = 0;
}

/** Closes the cycle that ended; the leftover goes to `targetId`, if any. */
export function closePlanCycleMock(targetId: string | null) {
  if (cycleClosed) return;
  if (targetId) {
    carried.set(targetId, (carried.get(targetId) ?? 0) + LAST_CYCLE_LEFTOVER);
  } else {
    leftoverKept = LAST_CYCLE_LEFTOVER;
  }
  cycleClosed = true;
}

export function addPlanTargetMock(
  body: CreatePlanTargetRequest,
  now: Date = new Date()
): PlanTarget {
  const id = `target-added-${addedTargets.length + 1}`;
  addedTargets.push({
    id,
    name: body.name,
    kind: body.kind,
    is_primary: false,
    saved: body.saved,
    goal: body.goal,
    deadline: body.deadline,
    monthly_deposit: body.monthly_deposit,
  });
  if (body.kind === "emergency" && body.monthly_expense) {
    monthlyExpenses.set(id, body.monthly_expense);
  }
  if (body.from_wishlist_id) removedWishes.add(body.from_wishlist_id);
  return buildTargets("safe", now).find((t) => t.id === id)!;
}

/** Null when there is no such fund. */
export function depositPlanTargetMock(
  id: string,
  amount: number
): PlanTarget | null {
  if (!buildTargets("safe", new Date()).some((t) => t.id === id)) return null;
  deposits.set(id, (deposits.get(id) ?? 0) + amount);
  return buildTargets("safe", new Date()).find((t) => t.id === id)!;
}

/**
 * Takes money out of a fund to cover a shortfall; null when there is no
 * such fund or it holds less than `amount`.
 */
export function withdrawPlanTargetMock(
  id: string,
  amount: number
): PlanTarget | null {
  const fund = buildTargets("safe", new Date()).find((t) => t.id === id);
  if (!fund || amount > fund.saved) return null;
  withdrawals.set(id, (withdrawals.get(id) ?? 0) + amount);
  return buildTargets("safe", new Date()).find((t) => t.id === id)!;
}

export function addPlanWishMock(
  body: CreatePlanWishlistRequest,
  now: Date = new Date()
): PlanWishlistItem {
  const wish = {
    id: `wish-added-${addedWishes.length + 1}`,
    name: body.name,
    amount: body.amount,
    deferred_on: toDateInputValue(now),
    image_url: body.image_url,
  };
  addedWishes.push(wish);
  return buildPlanMock("safe", now).wishlist.items.find(
    (w) => w.id === wish.id
  )!;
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
  safe: 6_130_000,
  warning: 5_130_000,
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

/**
 * A fund with its deposits added in, when it fills up at its deposit and,
 * for an emergency fund, how many months of spending it covers.
 */
function target(now: Date, stored: StoredTarget): PlanTarget {
  const saved =
    stored.saved +
    (deposits.get(stored.id) ?? 0) +
    (carried.get(stored.id) ?? 0) -
    (withdrawals.get(stored.id) ?? 0);
  const remaining = Math.max(0, stored.goal - saved);
  const monthsLeft =
    stored.monthly_deposit > 0
      ? Math.ceil(remaining / stored.monthly_deposit)
      : 0;
  const expense = monthlyExpenses.get(stored.id);
  return {
    ...stored,
    saved,
    projected_month: addMonths(now, monthsLeft),
    months_covered:
      stored.kind === "emergency" && expense
        ? Math.round((saved / expense) * 10) / 10
        : null,
  };
}

function buildTargets(status: FinancialStatus, now: Date): PlanTarget[] {
  const seeded: StoredTarget[] = [
    {
      id: "target-bali",
      name: "Liburan Bali",
      kind: "goal",
      is_primary: true,
      saved: BY_STATUS[status].primarySaved,
      goal: 4_000_000,
      deadline: addMonths(now, 6),
      monthly_deposit: 400_000,
    },
    {
      id: "target-emergency",
      name: "Dana darurat",
      kind: "emergency",
      is_primary: false,
      saved: 3_300_000,
      goal: 9_000_000,
      deadline: null,
      monthly_deposit: 300_000,
    },
    // Falls behind its deadline at this deposit — the late case.
    {
      id: "target-laptop",
      name: "Laptop kerja",
      kind: "goal",
      is_primary: false,
      saved: 1_200_000,
      goal: 8_000_000,
      deadline: addMonths(now, 9),
      monthly_deposit: 250_000,
    },
  ];
  return [...seeded, ...addedTargets].map((stored) => target(now, stored));
}

/**
 * Verdict for a wish added by hand, the way the assistant would give it:
 * how much of the daily limit is left after buying it today.
 */
function verdictFor(amount: number, free: number): FinancialStatus {
  const daily = free / DAYS_TO_PAYDAY;
  const after = (free - amount) / DAYS_TO_PAYDAY;
  if (after <= 0) return "stop";
  return after >= daily * 0.8 ? "safe" : "warning";
}

function buildWishlist(now: Date, free: number): PlanWishlistItem[] {
  const ago = (days: number) => toDateInputValue(addDays(now, -days));
  const seeded: PlanWishlistItem[] = [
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
  return [
    ...seeded,
    ...addedWishes.map((wish) => ({
      ...wish,
      verdict: verdictFor(wish.amount, free),
    })),
  ].filter((wish) => !removedWishes.has(wish.id));
}

export function buildPlanMock(
  status: FinancialStatus = "safe",
  now: Date = new Date(),
  /** Dummy only: show the payday "close last cycle" step. */
  closing = false,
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
  // Manual deposits come out of this cycle's cash, on top of the plan.
  const manual = [...deposits.values()].reduce((sum, d) => sum + d, 0);
  const savings =
    targets.reduce((sum, t) => sum + t.monthly_deposit, 0) + manual;
  // Only income already received counts; what is still on its way is
  // shown apart and joins the daily limit when it lands.
  const withdrawn = [...withdrawals.values()].reduce((sum, w) => sum + w, 0);
  const received = income.entries
    .filter((entry) => entry.received)
    .reduce((sum, entry) => sum + entry.amount, leftoverKept + withdrawn);
  const free = received - bills - savings;

  // What really happened, from Dompet. A payment tied to a bill is
  // the bill's; everything else this cycle is day-to-day spending.
  const today = toDateInputValue(now);
  const thisCycle = transactions.filter(
    (tx) => toDateInputValue(new Date(tx.date)) >= toDateInputValue(cycleStart)
  );
  const dayToDay = thisCycle.filter((tx) => !tx.bill_id);
  const spent = dayToDay.reduce((sum, tx) => sum + tx.total_amount, 0);
  const spentBeforeToday = dayToDay
    .filter((tx) => toDateInputValue(new Date(tx.date)) < today)
    .reduce((sum, tx) => sum + tx.total_amount, 0);
  const paidBills = buildBillsMock(now).bills.filter(
    (bill) => bill.paid_on !== null
  );
  const billsPaid = paidBills.reduce(
    (sum, bill) => sum + (bill.paid_amount ?? bill.amount),
    0
  );
  const billsPaidPlanned = paidBills.reduce(
    (sum, bill) => sum + bill.amount,
    0
  );
  // A bill that cost more than planned comes out of the day-to-day.
  const billsOver = billsPaid - billsPaidPlanned;
  const remaining = free - spent - billsOver;
  // Re-worked every day: what is left from before today, spread over the
  // days still to go (today included), so today's figure holds all day.
  const dailyLimit = Math.max(
    0,
    Math.floor((free - spentBeforeToday - billsOver) / DAYS_TO_PAYDAY)
  );
  const wishlistItems = buildWishlist(now, free);

  return {
    generated_at: toRfc3339(now),
    cycle_start: toDateInputValue(cycleStart),
    cycle_end: toDateInputValue(addDays(nextPayday, -1)),
    next_payday: toDateInputValue(nextPayday),
    days_to_payday: DAYS_TO_PAYDAY,
    income,
    allocation: {
      income: received,
      income_pending: income.total - received,
      bills,
      savings,
      free,
      spent,
      bills_paid: billsPaid,
      bills_paid_planned: billsPaidPlanned,
      remaining,
      daily_limit: dailyLimit,
      // Money that ran out is a stop, whatever the plan looked like.
      status: remaining < 0 ? "stop" : status,
    },
    targets,
    wishlist: {
      items: wishlistItems,
      recheck_date: toDateInputValue(nextPayday),
    },
    cycle_close:
      closing && !cycleClosed
        ? {
            leftover: LAST_CYCLE_LEFTOVER,
            recurring_bills: buildBillsMock(now).bills.filter(
              (b) => b.recurrence === "monthly"
            ).length,
            installments: buildBillsMock(now).debts.length,
            wishlist_checked: wishlistItems.length,
            wishlist_safe: wishlistItems.filter((w) => w.verdict === "safe")
              .length,
          }
        : null,
  };
}
