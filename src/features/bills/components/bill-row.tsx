"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "use-intl";

import { BillAmount } from "@/features/bills/components/bill-amount";
import { BillIcon } from "@/features/bills/components/bill-icon";
import { DebtDetail } from "@/features/bills/components/debt-detail";
import { ROUTES } from "@/lib/constants";
import { daysUntil, toLocalDate } from "@/lib/dates";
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
        // By the width of the bill list (`@container/bills`), not the
        // window. Narrow: icon and name, the amount and button on a line
        // below. Medium: amount and button stacked on the right. Wide: one
        // aligned row — name, due date, amount, button — like a table.
        "grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-x-3 rounded-xl px-3 py-3",
        "@md/bills:grid-cols-[2.5rem_minmax(0,1fr)_auto]",
        "@3xl/bills:grid-cols-[2.5rem_minmax(0,1fr)_11rem_8rem_7.5rem]",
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
        <p className={cn("truncate text-xs @3xl/bills:hidden", whenClass)}>
          {when}
        </p>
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

      <p
        className={cn(
          "hidden truncate text-[13px] @3xl/bills:block",
          whenClass
        )}
      >
        {when}
      </p>

      <div className="col-span-2 mt-2.5 flex items-center justify-between gap-3 @md/bills:col-span-1 @md/bills:mt-0 @md/bills:flex-col @md/bills:items-end @md/bills:gap-1.5 @3xl/bills:contents">
        <BillAmount bill={bill} />
        <div className="flex @3xl/bills:justify-end">
          {paid ? (
            <span className="text-xs font-semibold text-status-safe-strong">
              {t("paid")}
            </span>
          ) : (
            <Link
              href={`${ROUTES.TRANSACTIONS.LIST}?add=manual&bill=${encodeURIComponent(bill.id)}`}
              aria-label={t("payLabel", { name: bill.name })}
              className="inline-flex h-11 items-center rounded-full border border-border px-4 text-xs font-semibold whitespace-nowrap transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:h-9"
            >
              {t("pay")}
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}
