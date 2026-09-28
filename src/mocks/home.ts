import { toDateInputValue, toRfc3339 } from "@/lib/utils";
import type {
  FinancialStatus,
  HomeBill,
  HomeBudgetUsage,
  HomePattern,
  HomeResponse,
  HomeWishlist,
} from "@/types/api";

/**
 * Dummy data for the proposed `GET /api/v1/home`, served by the MSW
 * handler in mock mode only — never bundled into production.
 *
 * Every date is derived from `now`, so the screen always looks current,
 * and the three states carry the same bills, budgets and wishlist: only
 * the allowance and the score change, which is what the status is about.
 */

/** Payday is the anchor for "how long must this money last". */
const DAYS_TO_PAYDAY = 27;

function addDays(from: Date, days: number): string {
  const date = new Date(from);
  date.setDate(date.getDate() + days);
  return toDateInputValue(date);
}

function buildBills(now: Date): HomeBill[] {
  return [
    {
      id: "bill-rent",
      name: "Sewa kos",
      category: "bills",
      amount: 1_200_000,
      due_date: addDays(now, 3),
    },
    {
      id: "bill-paylater",
      name: "Cicilan paylater (3/6)",
      category: "others",
      amount: 350_000,
      due_date: addDays(now, 5),
    },
    {
      id: "bill-music",
      name: "Langganan musik",
      category: "entertainment",
      amount: 54_990,
      due_date: addDays(now, 6),
    },
    {
      id: "bill-electricity",
      name: "Listrik PLN",
      category: "bills",
      amount: 250_000,
      due_date: addDays(now, 8),
    },
  ];
}

const BUDGETS: HomeBudgetUsage[] = [
  { category: "food", spent: 620_000, limit: 800_000 },
  { category: "shopping", spent: 240_000, limit: 360_000 },
  { category: "transportation", spent: 180_000, limit: 300_000 },
];

function buildPattern(now: Date): HomePattern {
  return {
    item: "Jajan kopi",
    category: "food",
    increase_percent: 60,
    current_amount: 245_000,
    usual_amount: 150_000,
    projected_budget: "food",
    projected_empty_date: addDays(now, 20),
    suggested_limit: 150_000,
  };
}

function buildWishlist(now: Date): HomeWishlist {
  return {
    total: 3,
    next: {
      id: "wish-running-shoes",
      name: "Sepatu lari",
      amount: 450_000,
      recheck_date: addDays(now, DAYS_TO_PAYDAY),
    },
  };
}

/** What each status looks like: the allowance, the reason, the score. */
function buildState(status: FinancialStatus, now: Date) {
  const bills = buildBills(now);
  const rent = bills[0];

  if (status === "safe") {
    return {
      allowance: {
        status,
        level: "healthy" as const,
        daily_limit: 85_000,
        spent_today: 22_000,
        reason: { kind: "all_covered" as const },
      },
      health: {
        score: 82,
        score_delta: 4,
        days_to_payday: DAYS_TO_PAYDAY,
        days_within_limit: 12,
        savings_progress: 62,
      },
    };
  }

  if (status === "warning") {
    return {
      allowance: {
        status,
        level: "tight" as const,
        daily_limit: 45_000,
        spent_today: 18_000,
        reason: {
          kind: "bill_due" as const,
          bill_name: rent.name,
          amount: rent.amount,
          due_date: rent.due_date,
        },
      },
      health: {
        score: 64,
        score_delta: -6,
        days_to_payday: DAYS_TO_PAYDAY,
        days_within_limit: 4,
        savings_progress: 58,
      },
    };
  }

  return {
    allowance: {
      status,
      level: "short" as const,
      // Nothing is safe to spend, and the day already went past it.
      daily_limit: 0,
      spent_today: 12_000,
      reason: {
        kind: "shortfall" as const,
        bill_name: rent.name,
        shortfall: 300_000,
        due_date: rent.due_date,
      },
    },
    health: {
      score: 38,
      score_delta: -21,
      days_to_payday: DAYS_TO_PAYDAY,
      days_within_limit: 0,
      savings_progress: 55,
    },
  };
}

export function buildHomeMock(
  status: FinancialStatus = "safe",
  now: Date = new Date()
): HomeResponse {
  const { allowance, health } = buildState(status, now);
  return {
    generated_at: toRfc3339(now),
    allowance,
    health,
    upcoming_bills: buildBills(now),
    top_budgets: BUDGETS,
    pattern: buildPattern(now),
    wishlist: buildWishlist(now),
  };
}
