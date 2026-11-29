import { ArrowDownRight, ArrowUpRight, Minus, Wallet } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { daysUntil, formatDayDate } from "@/lib/dates";
import type { Locale } from "@/lib/i18n/config";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanResponse } from "@/types/api";

/** Bar fill and legend swatch of each part, so the two always match. */
const SWATCH = {
  scheduled: "bg-primary",
  extra: "bg-primary/40",
  pending: "border border-dashed border-primary",
} as const;

/**
 * The cycle's income so far. On the coral: only large type — the title
 * and what has come in (white on coral passes for large text only). The
 * rest sits on a white panel in ink, read like a receipt, label left and
 * amount right: one bar for the whole cycle, the kinds that came in, the
 * next income still on its way (the bar's dashed part), and how the
 * cycle's schedule compares with the last one. The figure is only what
 * has landed, matching the log below.
 */
export function IncomeReceivedCard({ plan }: { plan: PlanResponse }) {
  const t = useTranslations("plan.income");
  const locale = useLocale() as Locale;
  const money = (amount: number) => formatCurrency(amount, locale);

  const sumOf = (
    pick: (e: PlanResponse["income"]["entries"][number]) => boolean
  ) => plan.income.entries.filter(pick).reduce((sum, e) => sum + e.amount, 0);
  const scheduled = sumOf((e) => e.received && e.kind === "recurring");
  const extra = sumOf((e) => e.received && e.kind === "one_off");
  const pending = plan.allocation.income_pending;
  const received = plan.allocation.income;

  const bar = (
    [
      ["scheduled", scheduled],
      ["extra", extra],
      ["pending", pending],
    ] as const
  ).filter(([, amount]) => amount > 0);
  const kinds = (
    [
      ["scheduled", t("recurring"), scheduled],
      ["extra", t("oneOff"), extra],
    ] as const
  ).filter(([, , amount]) => amount > 0);

  // The whole cycle as scheduled against the last one — not what has
  // landed so far, which would read as a drop early in every cycle.
  const previous = plan.income.previous_total;
  const diff = previous > 0 ? plan.income.total - previous : null;
  const DiffIcon =
    diff === null || diff === 0
      ? Minus
      : diff > 0
        ? ArrowUpRight
        : ArrowDownRight;

  // The next income still on its way, and how many more after it.
  const upcoming = plan.income.entries
    .filter((e) => !e.received)
    .sort((a, b) => a.received_on.localeCompare(b.received_on));
  const next = upcoming[0];

  return (
    <div className="flex min-w-0 flex-col rounded-3xl bg-primary p-2 text-white">
      <div className="px-3 pt-3 pb-4 @2xl/main:px-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-xl font-semibold">{t("stats.received")}</h3>
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-foreground"
          >
            <Wallet size={16} />
          </span>
        </div>
        <p className="mt-1 text-[36px] leading-tight font-semibold tracking-tight tabular-nums @2xl/main:text-[42px]">
          {money(received)}
        </p>
      </div>

      <div className="flex flex-1 flex-col rounded-[18px] bg-card p-4 text-foreground @2xl/main:p-5">
        {bar.length > 0 && (
          <div aria-hidden="true" className="flex h-3 gap-0.5">
            {bar.map(([key, amount]) => (
              <span
                key={key}
                style={{ flexGrow: amount }}
                className={cn("min-w-1.5 basis-0 rounded-full", SWATCH[key])}
              />
            ))}
          </div>
        )}

        <dl className="mt-4 flex flex-col gap-2.5">
          {kinds.map(([key, label, amount]) => (
            <div key={key} className="flex items-center justify-between gap-3">
              <dt className="flex min-w-0 items-center gap-2 text-sm">
                <span
                  aria-hidden="true"
                  className={cn("h-3 w-3 shrink-0 rounded-[4px]", SWATCH[key])}
                />
                {label}
              </dt>
              <dd className="shrink-0 text-[15px] font-semibold tabular-nums">
                {money(amount)}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 border-t border-border pt-4">
          {next ? (
            <>
              <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-3 w-3 shrink-0 rounded-[4px]",
                    SWATCH.pending
                  )}
                />
                {upcoming.length > 1
                  ? t("stats.nextMore", { count: upcoming.length - 1 })
                  : t("stats.next")}
              </p>
              <div className="mt-1.5 flex items-baseline justify-between gap-3">
                <p className="min-w-0 truncate text-[15px] font-semibold">
                  {next.name}
                </p>
                <p className="shrink-0 text-[15px] font-semibold tabular-nums">
                  {money(next.amount)}
                </p>
              </div>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                {t("stats.nextWhen", {
                  date: formatDayDate(next.received_on, locale),
                  days: Math.max(0, daysUntil(next.received_on)),
                })}
              </p>
            </>
          ) : (
            <p className="text-sm font-medium">{t("stats.allIn")}</p>
          )}
        </div>

        {/* Pushed to the bottom when the card is taller than its content. */}
        {diff !== null && (
          <div className="mt-auto pt-4">
            <p className="flex items-start gap-2 border-t border-border pt-4 text-[13px] text-foreground/80">
              <DiffIcon
                size={16}
                aria-hidden="true"
                className="mt-px shrink-0 text-primary-strong"
              />
              {diff === 0
                ? t("stats.scheduleFlat")
                : t(diff > 0 ? "stats.scheduleUp" : "stats.scheduleDown", {
                    amount: money(Math.abs(diff)),
                  })}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
