"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "use-intl";

import { daysUntil, toLocalDate } from "@/features/plan/bills-utils";
import { BillAmount } from "@/features/plan/components/bills/bill-amount";
import { BillIcon } from "@/features/plan/components/bills/bill-icon";
import { DebtDetail } from "@/features/plan/components/bills/debt-detail";
import { ROUTES } from "@/lib/constants";
import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import { cn, formatCurrency } from "@/lib/utils";
import type { Bill, Debt } from "@/types/api";

/**
 * One bill. A bill that pays down a debt shows how far the debt has come
 * — in a ring around its icon and in one line, details behind "Detail" —
 * so a debt is listed only once. Late bills get a red date and a light
 * red wash.
 *
 * A bill turns paid only when its payment is logged in Dompet, so "Catat
 * bayar" opens that entry for this bill.
 */
export function BillRow({ bill, debt }: { bill: Bill; debt?: Debt }) {
  const t = useTranslations("plan.bills");
  const locale = useLocale() as Locale;
  const paid = bill.paid_on !== null;
  const days = daysUntil(bill.due_date);
  const late = !paid && days < 0;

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
      <BillIcon bill={bill} debt={debt} late={late} />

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
                amount: formatCurrency(debt.remaining, locale),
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
        <BillAmount bill={bill} />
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
