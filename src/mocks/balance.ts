import { toRfc3339 } from "@/lib/utils";
import { buildPlanMock } from "@/mocks/plan";
import type {
  FinancialStatus,
  HomeBalance,
  TransactionResponse,
} from "@/types/api";

/**
 * Dummy "saldo seharusnya" for Beranda, from real money only: income
 * received this cycle, minus what went to savings, minus everything
 * logged in Dompet since the cycle began (bill payments included —
 * the bills in Rencana are only the plan). The last check lives in
 * memory until reload.
 */

let lastCheck: HomeBalance["last_check"] = null;

export function resetBalanceMock() {
  lastCheck = null;
}

export function expectedBalance(
  status: FinancialStatus,
  now: Date,
  transactions: TransactionResponse[]
): number {
  const plan = buildPlanMock(status, now);
  const [year, month, day] = plan.cycle_start.split("-").map(Number);
  const cycleStart = new Date(year, month - 1, day);
  const spent = transactions
    .filter((tx) => new Date(tx.date) >= cycleStart)
    .reduce((sum, tx) => sum + tx.total_amount, 0);
  return plan.allocation.income - plan.allocation.savings - spent;
}

export function buildBalanceMock(
  status: FinancialStatus,
  now: Date,
  transactions: TransactionResponse[]
): HomeBalance {
  const newest = transactions.reduce<string | null>(
    (latest, tx) => (latest === null || tx.date > latest ? tx.date : latest),
    null
  );
  return {
    expected: expectedBalance(status, now, transactions),
    last_logged_at: newest,
    last_check: lastCheck,
  };
}

/** Saves a check of the real balance. */
export function checkBalanceMock(actual: number, now: Date = new Date()) {
  lastCheck = { checked_at: toRfc3339(now), actual };
}
