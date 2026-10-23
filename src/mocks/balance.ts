import { toRfc3339 } from "@/lib/utils";
import { buildBillsMock } from "@/mocks/bills";
import { buildPlanMock } from "@/mocks/plan";
import type {
  FinancialStatus,
  HomeBalance,
  TransactionResponse,
} from "@/types/api";

/**
 * Dummy "saldo seharusnya" for Beranda, from the same data every other
 * page uses: income received this cycle, minus bills already paid, minus
 * what went to savings, minus spending logged since the cycle began. The
 * last check lives in memory until reload.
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
  const billsPaid = buildBillsMock(now)
    .bills.filter((bill) => bill.paid_on !== null)
    .reduce((sum, bill) => sum + bill.amount, 0);
  // Bill payments are in `billsPaid` already, so they are skipped here.
  const spent = transactions
    .filter((tx) => !tx.bill_id && new Date(tx.date) >= cycleStart)
    .reduce((sum, tx) => sum + tx.total_amount, 0);
  return plan.allocation.income - billsPaid - plan.allocation.savings - spent;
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
