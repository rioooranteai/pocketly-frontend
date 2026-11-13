"use client";

import { useEffect } from "react";

import { ShortfallCard } from "@/features/plan/components/shortfall-card";
import { MoneyMap } from "@/features/plan/components/targets/money-map";
import { TargetsTab } from "@/features/plan/components/targets/targets-tab";
import { WishlistTab } from "@/features/plan/components/wishlist/wishlist-tab";
import type { PlanResponse } from "@/types/api";

/** Where each section sits, so a money map column can jump to it. */
export const ALLOCATION_SECTIONS = {
  savings: "plan-savings",
  wishlist: "plan-wishlist",
} as const;

/**
 * Rencana, read top to bottom like the money map: the map itself (bills
 * come from Dompet, where they are paid), the savings set aside, and the
 * wishlist that waits for what is left.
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
      <ShortfallCard
        plan={plan}
        wishlistSection={ALLOCATION_SECTIONS.wishlist}
      />
      <MoneyMap
        allocation={plan.allocation}
        sections={ALLOCATION_SECTIONS}
        daysToPayday={plan.days_to_payday}
        wishlistTotal={plan.wishlist.items.reduce(
          (sum, item) => sum + item.amount,
          0
        )}
      />
      <TargetsTab id={ALLOCATION_SECTIONS.savings} plan={plan} />
      <WishlistTab id={ALLOCATION_SECTIONS.wishlist} plan={plan} />
    </div>
  );
}
