"use client";

import {
  Check,
  CreditCard,
  Receipt,
  Repeat,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "use-intl";

import { daysUntil, toLocalDate } from "@/features/plan/bills-utils";
import { DebtDetail } from "@/features/plan/components/bills/debt-detail";
import { ringDashArray, shareOf } from "@/features/plan/utils";
import { ROUTES } from "@/lib/constants";
import { INTL_LOCALE } from "@/lib/i18n/config";
import { cn, formatCurrency } from "@/lib/utils";
import type { Bill, BillKind, Debt } from "@/types/api";

/** The icon tells the kind apart; colour is kept for status only. */
const KIND_ICON: Record<BillKind, LucideIcon> = {
  bill: Receipt,
  subscription: Repeat,
  installment: CreditCard,
  debt: Users,
};

/**
 * One bill. A bill that pays down a debt wears a ring around its icon for
 * how much of the debt is paid off, and one line with what is left, the
 * loan's details behind "Detail" — so a debt is listed only once. Late
 * bills get a red date and a light red wash.
 *
 * Rencana is the plan: a bill turns paid only when its payment is logged
 * in Dompet, so "Catat bayar" opens that entry for this bill. A paid
 * bill shows what it really cost when that differs from the plan.
 */
export function BillRow({ bill, debt }: { bill: Bill; debt?: Debt }) {
  const t = useTranslations("plan.bills");
  const locale = useLocale();
  const paid = bill.paid_on !== null;
  const paidAmount = paid ? bill.paid_amount : null;
  const diff = paidAmount !== null ? paidAmount - bill.amount : 0;
  const days = daysUntil(bill.due_date);
  const late = !paid && days < 0;
  const Icon = paid ? Check : KIND_ICON[bill.kind];
  const money = (amount: number) => formatCurrency(amount, locale);

  const date = (value: string) =>
    toLocalDate(value).toLocaleDateString(INTL_LOCALE[locale], {
      day: "numeric",
      month: "short",
    });

  const when = paid
    ? t("paidOn", { date: date(bill.paid_on!) })
    : late
      ? t("overdue", { count: -days, date: date(bill.due_date) })
      : t("due", {
          date: date(bill.due_date),
          when: days === 0 ? t("dueToday") : t("dueIn", { count: days }),
        });

  const progress = debt
    ? shareOf(debt.principal - debt.remaining, debt.principal)
    : 0;
  const whenClass = late
    ? "font-semibold text-status-stop-strong"
    : "text-muted-foreground";

  return (
    <li
      className={cn(
        // Phones: icon, name, then amount and button stacked on the right.
        // Wide screens: one aligned row — name, due date, amount, button —
        // so every bill lines up like a table.
        "grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-3 rounded-xl px-3 py-3",
        "lg:grid-cols-[2.5rem_minmax(0,1fr)_11rem_8rem_7.5rem]",
        late && "bg-status-stop-tint/60"
      )}
    >
      {debt ? (
        // A debt's icon sits in a ring showing how much of it is paid off.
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
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl bg-card",
            paid
              ? "text-status-safe-strong"
              : late
                ? "text-status-stop-strong"
                : "text-foreground/70"
          )}
        >
          <Icon size={18} />
        </span>
      )}

      <div className="min-w-0">
        <p
          className={cn(
            "truncate text-sm font-medium",
            paid && "text-foreground/70"
          )}
        >
          {bill.name}
        </p>
        <p className={cn("truncate text-xs lg:hidden", whenClass)}>{when}</p>
        {debt && (
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2.5 text-xs text-muted-foreground tabular-nums">
            <span>
              {t("row.debt", {
                paid: debt.paid_count,
                total: debt.tenor_months,
                amount: money(debt.remaining),
              })}
            </span>
            <DebtDetail debt={debt} />
          </p>
        )}
      </div>

      <p className={cn("hidden truncate text-[13px] lg:block", whenClass)}>
        {when}
      </p>

      <div className="flex flex-col items-end gap-1.5 lg:contents">
        <span className="flex flex-col items-end lg:items-end">
          <span
            className={cn(
              "text-[15px] font-semibold tabular-nums",
              paid && "text-muted-foreground"
            )}
          >
            {money(paidAmount ?? bill.amount)}
          </span>
          {/* Paid at a different amount: what was planned, and by how much. */}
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
        <div className="flex lg:justify-end">
          {paid ? (
            <span className="text-xs font-semibold text-status-safe-strong">
              {t("paid")}
            </span>
          ) : (
            <Link
              href={`${ROUTES.TRANSACTIONS.LIST}?add=manual&bill=${encodeURIComponent(bill.id)}`}
              aria-label={t("payLabel", { name: bill.name })}
              className="inline-flex h-11 items-center rounded-full border border-border px-4 text-xs font-semibold transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:h-9"
            >
              {t("pay")}
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}
