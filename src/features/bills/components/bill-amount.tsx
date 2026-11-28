import { useLocale, useTranslations } from "use-intl";

import { cn, formatCurrency } from "@/lib/utils";
import type { Bill } from "@/types/api";

/**
 * What the bill costs — or, once paid, what it really cost, with the
 * difference from the plan when there is one.
 */
export function BillAmount({ bill }: { bill: Bill }) {
  const t = useTranslations("plan.bills");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);
  const paid = bill.paid_on !== null;
  const paidAmount = paid ? bill.paid_amount : null;
  const diff = paidAmount !== null ? paidAmount - bill.amount : 0;

  return (
    <span className="flex flex-col items-end">
      <span
        className={cn(
          "text-[15px] font-semibold tabular-nums",
          paid && "text-muted-foreground"
        )}
      >
        {money(paidAmount ?? bill.amount)}
      </span>
      {diff !== 0 && (
        <span
          className={cn(
            "text-[11px] tabular-nums",
            diff > 0 ? "text-status-stop-strong" : "text-status-safe-strong"
          )}
        >
          {t(diff > 0 ? "costMore" : "costLess", {
            amount: money(Math.abs(diff)),
            plan: money(bill.amount),
          })}
        </span>
      )}
    </span>
  );
}
