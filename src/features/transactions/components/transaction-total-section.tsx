"use client";

import { DiscountCard } from "@/features/transactions/components/transaction-total/discount-card";
import { TotalBreakdown } from "@/features/transactions/components/transaction-total/total-breakdown";
import { getDiscountAmount } from "@/features/transactions/discount";
import type { DiscountValue } from "@/features/transactions/types";

/**
 * Receipt-level discount input (% or Rp) plus the subtotal → discount →
 * total breakdown. The discount only lives in the form; on save it's
 * folded into the item prices (see discount.ts).
 */
export function TransactionTotalSection({
  subtotal,
  itemCount = 0,
  discount,
  onDiscountChange,
}: {
  subtotal: number;
  /** Item rows, shown in the breakdown. */
  itemCount?: number;
  discount: DiscountValue;
  onDiscountChange: (discount: DiscountValue) => void;
}) {
  const amountOff = getDiscountAmount(subtotal, discount);

  return (
    <div className="flex flex-col gap-4">
      <DiscountCard
        discount={discount}
        amountOff={amountOff}
        onChange={onDiscountChange}
      />
      <TotalBreakdown
        itemCount={itemCount}
        subtotal={subtotal}
        discount={discount}
        amountOff={amountOff}
      />
    </div>
  );
}
