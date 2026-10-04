"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ChartSpline } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { Tile } from "@/features/plan/components/income/income-tile";
import {
  IncomeTrendChart,
  type TrendCycle,
} from "@/features/plan/components/income/income-trend-chart";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanIncome } from "@/types/api";

const RANGES = [3, 6, 9, 12] as const;

/**
 * Income over the last cycles as two lines — scheduled and extra — so a
 * change in the total can be traced to the part that moved. On top: the
 * change against the last cycle and the range switch; under the chart:
 * the legend and the average over the range.
 */
export function IncomeTrendTile({
  income,
  cycleStart,
  scheduled,
  extra,
}: {
  income: PlanIncome;
  cycleStart: string;
  /** This cycle's split, worked out by the caller. */
  scheduled: number;
  extra: number;
}) {
  const t = useTranslations("plan.income");
  const locale = useLocale();
  const [range, setRange] = useState<(typeof RANGES)[number]>(6);
  const money = (amount: number) => formatCurrency(amount, locale);

  const all: (TrendCycle & { total: number })[] = [
    ...income.history,
    { cycle_start: cycleStart, total: income.total, scheduled, extra },
  ];
  const cycles = all.slice(-range);
  const average = Math.round(
    cycles.reduce((sum, c) => sum + c.total, 0) / Math.max(1, cycles.length)
  );

  const diff = income.total - income.previous_total;
  const percent =
    income.previous_total > 0
      ? Math.round((Math.abs(diff) / income.previous_total) * 100)
      : 0;
  const ChangeIcon = diff < 0 ? ArrowDown : ArrowUp;

  const rangeSwitch = (
    <div role="group" aria-label={t("stats.range")} className="flex gap-1">
      {RANGES.map((count) => (
        <button
          key={count}
          type="button"
          aria-pressed={range === count}
          onClick={() => setRange(count)}
          className={cn(
            "h-8 rounded-full px-3 text-xs font-medium transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            range === count
              ? "bg-btn-dark text-white"
              : "bg-card text-muted-foreground hover:text-foreground"
          )}
        >
          {t("stats.rangeOption", { count })}
        </button>
      ))}
    </div>
  );

  return (
    <Tile
      icon={ChartSpline}
      title={t("stats.trend")}
      action={rangeSwitch}
      // 2.5× a stat card (140px), so the chart has no dead space.
      className="xl:h-[350px]"
    >
      <p className="mt-3 flex items-center gap-2.5 text-[22px] leading-tight font-medium tracking-tight tabular-nums">
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-white"
        >
          <ChangeIcon size={15} />
        </span>
        {diff === 0 || income.previous_total <= 0
          ? t("stats.changeFlat")
          : t(diff > 0 ? "stats.changeUp" : "stats.changeDown", {
              amount: money(Math.abs(diff)),
              percent,
            })}
      </p>

      <IncomeTrendChart
        cycles={cycles}
        labels={{ scheduled: t("recurring"), extra: t("oneOff") }}
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <div className="flex gap-4">
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-0.5 w-4 rounded-full bg-primary"
            />
            {t("recurring")}
          </span>
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-0.5 w-4 rounded-full bg-btn-dark"
            />
            {t("oneOff")}
          </span>
        </div>
        <span className="tabular-nums">
          {t("stats.averageValue", { amount: money(average) })}
        </span>
      </div>
    </Tile>
  );
}
