"use client";

import { useEffect } from "react";

import { BillsSection } from "@/features/plan/components/bills/bills-section";
import { RecurringIncomeSection } from "@/features/plan/components/income/recurring-income-section";
import { RebalanceCard } from "@/features/plan/components/rebalance-card";
import { MoneyMap } from "@/features/plan/components/targets/money-map";
import { TargetsTab } from "@/features/plan/components/targets/targets-tab";
import { WishlistTab } from "@/features/plan/components/wishlist/wishlist-tab";
import type { PlanResponse } from "@/types/api";

/** Where each section sits, so a money map column (or a link) can jump to it. */
export const ALLOCATION_SECTIONS = {
  rebalance: "plan-rebalance",
  income: "plan-income",
  bills: "plan-bills",
  savings: "plan-savings",
  wishlist: "plan-wishlist",
} as const;

/**
 * Rencana, read top to bottom like the money map: the map itself, then
 * one section per column — the income it starts from, the bills and
 * debts it pays first, the savings set aside, and the wishlist that waits
 * for what is left. Everything the plan is built on is set up here;
 * what really happens to the money is logged in Dompet.
 */
export function AllocationTab({ plan }: { plan: PlanResponse }) {
  // Links from Beranda ("Lihat semua tagihan", "Lihat wishlist") carry the
  // section as #hash; the tab renders after the data loads, so scroll here.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (Object.values(ALLOCATION_SECTIONS).includes(id as never)) {
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    }
  }, []);

  return (
    <div className="flex flex-col gap-4">
      {plan.rebalance && (
        <RebalanceCard
          id={ALLOCATION_SECTIONS.rebalance}
          rebalance={plan.rebalance}
          dailyLimit={plan.allocation.daily_limit}
        />
      )}
      <MoneyMap
        allocation={plan.allocation}
        sections={ALLOCATION_SECTIONS}
        daysToPayday={plan.days_to_payday}
        wishlistTotal={plan.wishlist.items.reduce(
          (sum, item) => sum + item.amount,
          0
        )}
      />
      <RecurringIncomeSection id={ALLOCATION_SECTIONS.income} plan={plan} />
      <BillsSection
        id={ALLOCATION_SECTIONS.bills}
        allocation={plan.allocation}
        daysToPayday={plan.days_to_payday}
      />
      <TargetsTab id={ALLOCATION_SECTIONS.savings} plan={plan} />
      <WishlistTab id={ALLOCATION_SECTIONS.wishlist} plan={plan} />
    </div>
  );
}
