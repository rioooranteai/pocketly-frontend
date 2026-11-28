import type { PlanAllocation } from "@/types/api";

export type StageKey = "income" | "bills" | "savings" | "wishlist";

export interface Stage {
  key: StageKey;
  /** What is left after this step. */
  left: number;
  /** What this step took from the one before; 0 for the income. */
  took: number;
}

/**
 * The money map's steps: what the plan starts from, what is left after
 * bills and debts, after savings, and after the wishlist. Money the agent
 * took back out of savings joins the start, so the steps still add up.
 */
export function moneyMapStages(a: PlanAllocation, wishlistTotal: number) {
  const start = a.income + a.from_savings;
  const afterBills = Math.max(0, start - a.bills);
  const free = Math.max(0, a.free);
  const wishlist = Math.min(free, wishlistTotal);
  const stages: Stage[] = [
    { key: "income", left: start, took: 0 },
    { key: "bills", left: afterBills, took: start - afterBills },
    { key: "savings", left: free, took: afterBills - free },
    { key: "wishlist", left: free - wishlist, took: wishlist },
  ];
  return { start, free, stages };
}

/** The bar colour for a step; the last one is only a preview. */
export function stageTone(key: StageKey, isLast: boolean) {
  if (key === "savings") return "savings";
  return isLast ? "preview" : "money";
}
