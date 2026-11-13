import { toDateInputValue, toRfc3339 } from "@/lib/utils";
import type {
  FinancialStatus,
  HomeBill,
  HomeCategorySpend,
  HomePattern,
  HomeResponse,
  HomeWishlist,
  TransactionResponse,
} from "@/types/api";
import { buildBalanceMock } from "@/mocks/balance";
import { buildPlanMock } from "@/mocks/plan";
import { createSeedTransactions } from "@/mocks/seed";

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

/**
 * The month's three biggest categories, summed from the same transactions
 * Dompet lists, so the two pages always agree.
 */
export function topCategories(
  transactions: TransactionResponse[],
  now: Date
): HomeCategorySpend[] {
  const thisMonth = transactions.filter((tx) => {
    const date = new Date(tx.date);
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
    );
  });
  const total = thisMonth.reduce((sum, tx) => sum + tx.total_amount, 0);
  const byCategory = new Map<string, HomeCategorySpend>();
  for (const tx of thisMonth) {
    const entry = byCategory.get(tx.category) ?? {
      category: tx.category,
      amount: 0,
      count: 0,
      share: 0,
    };
    entry.amount += tx.total_amount;
    entry.count += 1;
    byCategory.set(tx.category, entry);
  }
  return [...byCategory.values()]
    .map((entry) => ({
      ...entry,
      share: total > 0 ? Math.round((entry.amount / total) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3);
}

/**
 * The habit and what it costs if it keeps up until payday, measured
 * against the daily limit — there are no per-category caps to run dry.
 */
function buildPattern(dailyLimit: number): HomePattern {
  const current = 245_000;
  const usual = 150_000;
  const extra =
    Math.round((((current - usual) / 7) * DAYS_TO_PAYDAY) / 1000) * 1000;
  return {
    item: "Jajan kopi",
    category: "food",
    increase_percent: 60,
    current_amount: current,
    usual_amount: usual,
    extra_until_payday: extra,
    daily_limit_after: Math.max(
      0,
      Math.floor((dailyLimit - extra / DAYS_TO_PAYDAY) / 1000) * 1000
    ),
    query: "kopi",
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
        reason: { kind: "all_covered" as const },
      },
      health: {
        score: 82,
        score_delta: 4,
        days_to_payday: DAYS_TO_PAYDAY,
        days_within_limit: 12,
      },
    };
  }

  if (status === "warning") {
    return {
      allowance: {
        status,
        level: "tight" as const,
        daily_limit: 45_000,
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
      },
    };
  }

  return {
    allowance: {
      status,
      level: "short" as const,
      // Nothing is safe to spend, and the day already went past it.
      daily_limit: 0,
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
    },
  };
}

export function buildHomeMock(
  status: FinancialStatus = "safe",
  now: Date = new Date(),
  transactions: TransactionResponse[] = createSeedTransactions()
): HomeResponse {
  // The same plan Rencana shows, measured against Dompet: its daily
  // limit is re-worked from what is really left, and money that ran out
  // turns the day to stop.
  const plan = buildPlanMock(status, now, false, transactions);
  const state = buildState(plan.allocation.status, now);
  const allowance = {
    ...state.allowance,
    daily_limit: plan.allocation.daily_limit,
  };
  const { health } = state;
  // Summed from Rencana's savings funds: everything saved ÷ every goal.
  const targets = plan.targets;
  const saved = targets.reduce((sum, t) => sum + t.saved, 0);
  const goal = targets.reduce((sum, t) => sum + t.goal, 0);
  // Spent today, from the same transactions Dompet lists. Payments
  // tied to a bill are left out: bills are set aside in Rencana before
  // the daily limit, so paying one doesn't eat into the day.
  const spentToday = transactions
    .filter((tx) => {
      const date = new Date(tx.date);
      return (
        !tx.bill_id &&
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth() &&
        date.getDate() === now.getDate()
      );
    })
    .reduce((sum, tx) => sum + tx.total_amount, 0);
  return {
    generated_at: toRfc3339(now),
    allowance: { ...allowance, spent_today: spentToday },
    health: {
      ...health,
      savings_progress: goal > 0 ? Math.round((saved / goal) * 100) : 0,
    },
    upcoming_bills: buildBills(now),
    top_categories: topCategories(transactions, now),
    pattern: buildPattern(allowance.daily_limit),
    wishlist: buildWishlist(now),
    balance: buildBalanceMock(status, now, transactions),
  };
}
