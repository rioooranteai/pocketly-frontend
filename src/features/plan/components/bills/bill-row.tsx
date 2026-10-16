"use client";

import {
  Check,
  CreditCard,
  Receipt,
  Repeat,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { daysUntil, toLocalDate } from "@/features/plan/bills-utils";
import { usePayBill } from "@/features/plan/hooks/use-bills";
import { INTL_LOCALE } from "@/lib/i18n/config";
import { cn, formatCurrency } from "@/lib/utils";
import type { Bill, BillKind } from "@/types/api";

const KIND_LOOK: Record<BillKind, { icon: LucideIcon; tile: string }> = {
  bill: {
    icon: Receipt,
    tile: "bg-category-bills text-category-bills-foreground",
  },
  subscription: {
    icon: Repeat,
    tile: "bg-category-entertainment text-category-entertainment-foreground",
  },
  installment: {
    icon: CreditCard,
    tile: "bg-category-others text-category-others-foreground",
  },
  debt: {
    icon: Users,
    tile: "bg-category-health text-category-health-foreground",
  },
};

/**
 * One bill: what and what kind, when it is due, how much — and either
 * "Tandai dibayar" or a quiet "Lunas". Overdue rows are tinted red.
 */
export function BillRow({ bill }: { bill: Bill }) {
  const t = useTranslations("plan.bills");
  const locale = useLocale();
  const pay = usePayBill();
  const paid = bill.paid_on !== null;
  const days = daysUntil(bill.due_date);
  const late = !paid && days < 0;
  const look = paid
    ? { icon: Check, tile: "bg-status-safe-tint text-status-safe-strong" }
    : late
      ? {
          icon: KIND_LOOK[bill.kind].icon,
          tile: "bg-card text-status-stop-strong",
        }
      : KIND_LOOK[bill.kind];
  const Icon = look.icon;

  const date = (value: string) =>
    toLocalDate(value).toLocaleDateString(INTL_LOCALE[locale], {
      weekday: "short",
      day: "numeric",
      month: "short",
    });

  const meta = [
    t(`kinds.${bill.kind}`),
    t(`recurrence.${bill.recurrence}`),
    bill.installment &&
      t("installment", {
        number: bill.installment.number,
        total: bill.installment.total,
      }),
  ]
    .filter(Boolean)
    .join(" · ");

  const when = paid
    ? t("paidOn", { date: date(bill.paid_on!) })
    : late
      ? t("overdue", { count: -days })
      : days === 0
        ? t("dueToday")
        : t("dueIn", { count: days });

  return (
    <li
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl px-3 py-2.5 sm:flex-nowrap",
        late && "bg-status-stop-tint"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
          look.tile
        )}
      >
        <Icon size={18} />
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate text-sm font-medium",
            paid && "text-foreground/80"
          )}
        >
          {bill.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">{meta}</p>
      </div>
      <div className="w-28 shrink-0">
        {!paid && <p className="text-[13px]">{date(bill.due_date)}</p>}
        <p
          className={cn(
            "text-xs",
            late
              ? "font-semibold text-status-stop-strong"
              : "text-muted-foreground"
          )}
        >
          {when}
        </p>
      </div>
      <span
        className={cn(
          "w-28 shrink-0 text-right text-[15px] font-semibold tabular-nums",
          paid && "text-muted-foreground"
        )}
      >
        {formatCurrency(bill.amount, locale)}
      </span>
      <div className="flex w-32 shrink-0 justify-end">
        {paid ? (
          <span className="text-xs font-bold text-status-safe-strong">
            {t("paid")}
          </span>
        ) : (
          <Button
            size="sm"
            variant={late ? "default" : "outline"}
            disabled={pay.isPending}
            onClick={() => pay.mutate(bill.id)}
            aria-label={t("payLabel", { name: bill.name })}
            className="h-9 rounded-full px-3.5 text-xs font-semibold"
          >
            {pay.isPending ? t("paying") : t("pay")}
          </Button>
        )}
      </div>
    </li>
  );
}
