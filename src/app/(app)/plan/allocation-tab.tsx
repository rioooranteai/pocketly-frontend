"use client";

import { useEffect } from "react";

import { BillsSection } from "@/features/bills/components/bills-section";
import { RecurringIncomeSection } from "@/features/income/components/recurring-income-section";
import { RebalanceCard } from "@/features/plan/components/rebalance-card";
import { MoneyMap } from "@/features/plan/components/money-map";
import { TargetsTab } from "@/features/savings/components/targets-tab";
import { WishlistTab } from "@/features/wishlist/components/wishlist-tab";
import { ALLOCATION_SECTIONS } from "@/lib/constants";
import type { PlanResponse } from "@/types/api";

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
    // Bands of Rencana's one card, a hairline between each.
    <div className="flex flex-col divide-y divide-border">
      {plan.rebalance && (
        // The agent's note keeps its own tinted box inside the band.
        <div className="p-5 @2xl/main:px-6">
          <RebalanceCard
            id={ALLOCATION_SECTIONS.rebalance}
            rebalance={plan.rebalance}
            dailyLimit={plan.allocation.daily_limit}
          />
        </div>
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
      <BillsSection id={ALLOCATION_SECTIONS.bills} />
      <TargetsTab id={ALLOCATION_SECTIONS.savings} plan={plan} />
      <WishlistTab id={ALLOCATION_SECTIONS.wishlist} plan={plan} />
    </div>
  );
}
