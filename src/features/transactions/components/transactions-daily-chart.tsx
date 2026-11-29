"use client";

import { useLocale, useTranslations } from "use-intl";

import { filterTransactions } from "@/features/transactions/list-utils";
import { INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import { cn, formatCurrency } from "@/lib/utils";
import type { TransactionResponse } from "@/types/api";

/**
 * The month's spending day by day, one thin ink bar per day — the same
 * ink as "Keluar" in the income tab's in-vs-out chart. Days still to come
 * are left empty; today's label is bold. A dashed line marks the average
 * of the days so far, and only the biggest day carries its amount.
 * Hovering or focusing a day shows its total; the same text is each
 * day's accessible name. Like the summary above it, it covers the whole
 * month whatever the search or category filter.
 */
export function TransactionsDailyChart({
  transactions,
  month,
}: {
  transactions: TransactionResponse[];
  month: Date;
}) {
  const t = useTranslations("transactions.daily");
  const locale = useLocale() as Locale;
  const intl = INTL_LOCALE[locale];
  const money = (amount: number) => formatCurrency(amount, locale);
  const compact = new Intl.NumberFormat(intl, {
    notation: "compact",
    maximumFractionDigits: 1,
  });

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const dayCount = new Date(year, monthIndex + 1, 0).getDate();
  const now = new Date();
  const isThisMonth =
    now.getFullYear() === year && now.getMonth() === monthIndex;
  const isPastMonth =
    new Date(year, monthIndex, 1) <
    new Date(now.getFullYear(), now.getMonth(), 1);
  // Days that have happened: all of a past month, up to today in this one.
  const daysSoFar = isThisMonth ? now.getDate() : isPastMonth ? dayCount : 0;

  const days = Array.from({ length: dayCount }, () => ({ total: 0, count: 0 }));
  for (const tx of filterTransactions(transactions, {
    month,
    search: "",
    category: "all",
  })) {
    const day = days[new Date(tx.date).getDate() - 1];
    day.total += tx.total_amount;
    day.count += 1;
  }

  const monthTotal = days.reduce((sum, d) => sum + d.total, 0);
  if (monthTotal === 0) return null;

  const max = Math.max(...days.map((d) => d.total));
  const peak = days.findIndex((d) => d.total === max);
  // Over the days that have passed only: a purchase dated later this
  // month mustn't lift the average of days it didn't happen on.
  const spentSoFar = days
    .slice(0, daysSoFar)
    .reduce((sum, d) => sum + d.total, 0);
  const average = daysSoFar > 0 ? Math.round(spentSoFar / daysSoFar) : 0;
  const pct = (value: number) => `${(value / max) * 100}%`;
  const dateLabel = (day: number) =>
    new Date(year, monthIndex, day).toLocaleDateString(intl, {
      weekday: "long",
      day: "numeric",
      month: "short",
    });
  // Day numbers under the bars: the 1st, every 7th, and the last —
  // and today, which wins over a tick too close to share the space.
  const ticks = new Set([1, 8, 15, 22, dayCount]);

  return (
    <figure className="rounded-[18px] bg-card px-4 pt-4 pb-3 text-foreground @2xl/main:px-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <figcaption className="text-[15px] font-medium">
          {t("title")}
        </figcaption>
        {average > 0 && (
          <p className="flex items-center gap-2 text-[13px] text-muted-foreground tabular-nums">
            <span
              aria-hidden="true"
              className="w-4 border-t-2 border-dashed border-foreground/40"
            />
            {t("average", { amount: money(average) })}
          </p>
        )}
      </div>

      <div className="relative mt-6 h-24 @2xl/main:h-28">
        {average > 0 && (
          <div
            aria-hidden="true"
            style={{ bottom: pct(Math.min(average, max)) }}
            className="pointer-events-none absolute inset-x-0 z-[1] border-t-2 border-dashed border-foreground/25"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 border-t border-foreground/15"
        />

        <ol className="relative flex h-full items-end gap-[2px]">
          {days.map((day, i) => {
            const n = i + 1;
            const future = n > daysSoFar;
            const label = t("dayLabel", {
              date: dateLabel(n),
              amount: money(day.total),
              count: day.count,
            });
            return (
              <li
                key={n}
                className="group relative flex h-full min-w-0 flex-1 items-end justify-center"
              >
                {!future && (
                  <button
                    type="button"
                    aria-label={label}
                    className="absolute inset-y-0 -inset-x-px cursor-default rounded-sm transition-colors group-hover:bg-foreground/[0.05] focus-visible:bg-foreground/[0.05] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  />
                )}
                {day.total > 0 && (
                  <span
                    aria-hidden="true"
                    style={{ height: pct(day.total) }}
                    className="pointer-events-none relative w-full max-w-2.5 min-h-[3px] rounded-t-[3px] bg-btn-dark"
                  >
                    {/* The one direct label: the month's biggest day. */}
                    {i === peak && (
                      <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 text-[11px] font-semibold whitespace-nowrap text-foreground tabular-nums">
                        {compact.format(day.total)}
                      </span>
                    )}
                  </span>
                )}

                {!future && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none invisible absolute bottom-full z-10 mb-2 w-max rounded-xl border border-border bg-card px-3 py-2 text-left opacity-0 shadow-[0_12px_32px_rgba(0,0,0,0.12)] transition-opacity duration-150 motion-reduce:transition-none",
                      "group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100",
                      n <= dayCount / 2 ? "left-0" : "right-0"
                    )}
                  >
                    <span className="block text-[13px] font-semibold capitalize">
                      {dateLabel(n)}
                    </span>
                    <span className="block text-[13px] text-muted-foreground tabular-nums">
                      {day.count > 0
                        ? t("dayValue", {
                            amount: money(day.total),
                            count: day.count,
                          })
                        : t("dayEmpty")}
                    </span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <ol
        aria-hidden="true"
        className="mt-1.5 flex gap-[2px] text-[11px] text-muted-foreground tabular-nums"
      >
        {days.map((_, i) => {
          const n = i + 1;
          const today = isThisMonth && n === daysSoFar;
          return (
            <li
              key={n}
              className={cn(
                "flex min-w-0 flex-1 justify-center overflow-visible whitespace-nowrap",
                today && "font-semibold text-foreground"
              )}
            >
              {today ||
              (ticks.has(n) && !(isThisMonth && Math.abs(n - daysSoFar) <= 2))
                ? n
                : ""}
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
