import { toDateInputValue } from "@/lib/utils";
import { addDays } from "@/mocks/calendar";
import { ALLOWANCE, BY_STATUS, SALARY } from "@/mocks/plan/story";
import type {
  CreatePlanIncomeRequest,
  FinancialStatus,
  PlanIncome,
  PlanIncomeEntry,
} from "@/types/api";

/**
 * Changes made through the forms, kept in memory until reload: entries
 * added, edits by id (seed entries included) and ids deleted.
 */
const added: PlanIncomeEntry[] = [];
const edited = new Map<string, CreatePlanIncomeRequest>();
const removed = new Set<string>();

export function resetIncomeMock() {
  added.length = 0;
  edited.clear();
  removed.clear();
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

/**
 * What went out in each of those cycles, as a share of what came in:
 * mostly a little under, twice over (the 3rd and 6th).
 */
const HISTORY_SPENT_SHARE = [
  0.94, 0.9, 1.06, 0.88, 0.92, 1.03, 0.86, 0.91, 0.89, 0.93, 0.9,
];

/** An entry with a form's values laid over it. */
export function applyIncome(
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

export function recordIncomeEdit(id: string, body: CreatePlanIncomeRequest) {
  edited.set(id, body);
}

export function recordIncomeRemoval(id: string) {
  removed.add(id);
}

/** The cycle's income: seed entries plus the form changes, and its history. */
export function buildIncome(
  status: FinancialStatus,
  cycleStart: Date,
  now: Date
): PlanIncome {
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
        spent: Math.round((total * HISTORY_SPENT_SHARE[i]) / 1000) * 1000,
      };
    }),
    // Filled in from Dompet by the caller, which has the transactions.
    spent: 0,
    entries: current,
  };
}
