"use client";

import { useState } from "react";
import { ChartColumn } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import {
  IncomeCashflowChart,
  type CashflowCycle,
} from "@/features/income/components/income-cashflow-chart";
import { Tile } from "@/features/income/components/income-tile";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanResponse } from "@/types/api";

const RANGES = [3, 6, 9, 12] as const;

/**
 * Did the money last? What came in against what went out, cycle by cycle.
 * On top: the last finished cycle's result in one line, and the range
 * switch; under the chart: the legend and the average over the range.
 */
export function IncomeCashflowTile({ plan }: { plan: PlanResponse }) {
  const t = useTranslations("plan.income");
  const locale = useLocale();
  const [range, setRange] = useState<(typeof RANGES)[number]>(6);
  const money = (amount: number) => formatCurrency(amount, locale);
  const { income, allocation } = plan;

  const all: CashflowCycle[] = [
    ...income.history.map((c) => ({
      cycle_start: c.cycle_start,
      in: c.total,
      pending: 0,
      out: c.spent,
    })),
    {
      cycle_start: plan.cycle_start,
      in: allocation.income,
      pending: allocation.income_pending,
      out: income.spent,
      current: true,
    },
  ];
  const cycles = all.slice(-range);

  // Results come from finished cycles only: the running one isn't over.
  const finished = cycles.filter((c) => !c.current);
  const last = income.history.at(-1);
  const lastNet = last ? last.total - last.spent : null;
  const average =
    finished.length > 0
      ? Math.round(
          finished.reduce((sum, c) => sum + c.in - c.out, 0) / finished.length
        )
      : null;

  const rangeSwitch = (
    <div
      role="group"
      aria-label={t("stats.range")}
      className="flex w-full items-center gap-1 @sm/tile:w-auto"
    >
      {RANGES.map((count) => (
        <button
          key={count}
          type="button"
          aria-pressed={range === count}
          onClick={() => setRange(count)}
          className={cn(
            "h-8 flex-1 rounded-full px-2 text-xs font-medium whitespace-nowrap transition-colors @sm/tile:flex-none @sm/tile:px-3",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            range === count
              ? "bg-btn-dark text-white"
              : "bg-card text-muted-foreground hover:text-foreground"
          )}
        >
          {/* A narrow tile shows the bare number, the unit once after
              the row; a screen reader always hears "3 siklus". */}
          <span className="@sm/tile:hidden" aria-hidden="true">
            {count}
          </span>
          <span className="@max-sm/tile:sr-only">
            {t("stats.rangeOption", { count })}
          </span>
        </button>
      ))}
      <span
        aria-hidden="true"
        className="shrink-0 pl-1 text-xs text-muted-foreground @sm/tile:hidden"
      >
        {t("stats.rangeUnit")}
      </span>
    </div>
  );

  return (
    <Tile
      icon={ChartColumn}
      title={t("stats.cashflow")}
      action={rangeSwitch}
      className="@5xl/main:min-h-[380px]"
    >
      {lastNet !== null && (
        <p
          className={cn(
            "mt-3 text-[22px] leading-tight font-medium tracking-tight tabular-nums",
            lastNet < 0 && "text-status-stop-strong"
          )}
        >
          {lastNet === 0
            ? t("stats.lastEven")
            : t(lastNet > 0 ? "stats.lastSaved" : "stats.lastShort", {
                amount: money(Math.abs(lastNet)),
              })}
        </p>
      )}

      <figure className="flex min-h-0 flex-1 flex-col">
        <figcaption className="sr-only">{t("stats.cashflowLabel")}</figcaption>
        <IncomeCashflowChart cycles={cycles} />
      </figure>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <div className="flex gap-4">
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-[3px] bg-primary"
            />
            {t("stats.in")}
          </span>
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-[3px] bg-btn-dark"
            />
            {t("stats.out")}
          </span>
          {allocation.income_pending > 0 && (
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-[3px] border border-dashed border-primary"
              />
              {t("stats.pending")}
            </span>
          )}
        </div>
        {average !== null && (
          <span className="tabular-nums">
            {t("stats.averageNet", {
              sign: average < 0 ? "minus" : "plus",
              amount: money(Math.abs(average)),
            })}
          </span>
        )}
      </div>
    </Tile>
  );
}
