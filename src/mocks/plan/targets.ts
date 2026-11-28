import { addMonths } from "@/mocks/calendar";
import { monthsUntil } from "@/lib/dates";
import { BY_STATUS } from "@/mocks/plan/story";
import { removeWish } from "@/mocks/plan/wishlist";
import type {
  CreatePlanTargetRequest,
  FinancialStatus,
  PlanTarget,
} from "@/types/api";

/** Savings funds added, and deposits by fund id, kept until reload. */
type StoredTarget = Omit<
  PlanTarget,
  "projected_month" | "months_covered" | "required_monthly_deposit"
>;
const addedTargets: StoredTarget[] = [];
const deposits = new Map<string, number>();
/** A month of spending per emergency fund, to size it in months. */
const monthlyExpenses = new Map<string, number>([
  ["target-emergency", 3_000_000],
]);

export function resetTargetsMock() {
  addedTargets.length = 0;
  deposits.clear();
  monthlyExpenses.clear();
  monthlyExpenses.set("target-emergency", 3_000_000);
}

/** Manual deposits come out of this cycle's cash, on top of the plan. */
export function manualDeposits(): number {
  return [...deposits.values()].reduce((sum, d) => sum + d, 0);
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
  if (body.from_wishlist_id) removeWish(body.from_wishlist_id);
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
 * A fund with its deposits added in, when it fills up at its deposit and,
 * for an emergency fund, how many months of spending it covers.
 */
function target(now: Date, stored: StoredTarget): PlanTarget {
  const saved = stored.saved + (deposits.get(stored.id) ?? 0);
  const remaining = Math.max(0, stored.goal - saved);
  const monthsLeft =
    stored.monthly_deposit > 0
      ? Math.ceil(remaining / stored.monthly_deposit)
      : 0;
  const expense = monthlyExpenses.get(stored.id);
  const projected = addMonths(now, monthsLeft);
  return {
    ...stored,
    saved,
    projected_month: projected,
    required_monthly_deposit:
      stored.deadline !== null && projected > stored.deadline
        ? requiredDeposit(remaining, monthsUntil(stored.deadline, now))
        : null,
    months_covered:
      stored.kind === "emergency" && expense
        ? Math.round((saved / expense) * 10) / 10
        : null,
  };
}

export function buildTargets(status: FinancialStatus, now: Date): PlanTarget[] {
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
 * What the dummy backend answers for a late fund: what is left over the
 * months to its deadline, up to the next thousand. The real rule is the
 * backend's.
 */
function requiredDeposit(remaining: number, months: number): number {
  return Math.ceil(remaining / Math.max(1, months) / 1000) * 1000;
}
