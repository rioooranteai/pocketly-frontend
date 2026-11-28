import {
  Check,
  CreditCard,
  Receipt,
  Repeat,
  Users,
  type LucideIcon,
} from "lucide-react";

import { ringDashArray, shareOf } from "@/features/plan/utils";
import { cn } from "@/lib/utils";
import type { Bill, BillKind, Debt } from "@/types/api";

/** The icon tells the kind apart; colour is kept for status only. */
const KIND_ICON: Record<BillKind, LucideIcon> = {
  bill: Receipt,
  subscription: Repeat,
  installment: CreditCard,
  debt: Users,
};

/**
 * A bill's icon: a tick once paid, its kind otherwise. A bill that pays
 * down a debt sits in a ring showing how much of the debt is paid off.
 */
export function BillIcon({
  bill,
  debt,
  late,
}: {
  bill: Bill;
  debt?: Debt;
  late: boolean;
}) {
  const paid = bill.paid_on !== null;
  const Icon = paid ? Check : KIND_ICON[bill.kind];
  const tone = paid
    ? "text-status-safe-strong"
    : late
      ? "text-status-stop-strong"
      : "text-foreground/70";

  if (!debt) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-xl bg-card",
          tone
        )}
      >
        <Icon size={18} />
      </span>
    );
  }

  const progress = shareOf(debt.principal - debt.remaining, debt.principal);
  return (
    <span aria-hidden="true" className="relative h-10 w-10">
      <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full">
        <circle
          cx="20"
          cy="20"
          r="18"
          fill="none"
          strokeWidth="3"
          className="stroke-card"
        />
        <circle
          cx="20"
          cy="20"
          r="18"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={ringDashArray(progress, 18)}
          transform="rotate(-90 20 20)"
          className="stroke-primary"
        />
      </svg>
      <span
        className={cn(
          "absolute inset-[5px] flex items-center justify-center rounded-full bg-card",
          late ? "text-status-stop-strong" : "text-foreground/70"
        )}
      >
        <Icon size={15} />
      </span>
    </span>
  );
}
