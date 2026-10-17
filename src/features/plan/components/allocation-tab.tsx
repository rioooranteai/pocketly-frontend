import { BillsSection } from "@/features/plan/components/bills/bills-section";
import { MoneyMap } from "@/features/plan/components/targets/money-map";
import { TargetsTab } from "@/features/plan/components/targets/targets-tab";
import { WishlistTab } from "@/features/plan/components/wishlist/wishlist-tab";
import type { PlanResponse } from "@/types/api";

/** Where each section sits, so a money map column can jump to it. */
export const ALLOCATION_SECTIONS = {
  bills: "plan-bills",
  savings: "plan-savings",
  wishlist: "plan-wishlist",
} as const;

/**
 * Alokasi, read top to bottom like the money map: the map itself, then
 * the bills and debts paid first, the savings set aside next, and the
 * wishlist that waits for what is left.
 */
export function AllocationTab({ plan }: { plan: PlanResponse }) {
  return (
    <div className="flex flex-col gap-4">
      <MoneyMap
        allocation={plan.allocation}
        sections={ALLOCATION_SECTIONS}
        wishlistTotal={plan.wishlist.items.reduce(
          (sum, item) => sum + item.amount,
          0
        )}
      />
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
