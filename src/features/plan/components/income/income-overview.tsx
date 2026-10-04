import {
  CalendarClock,
  ChartPie,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { NextIncomeTile } from "@/features/plan/components/income/income-insights";
import { IncomeTrendTile } from "@/features/plan/components/income/income-trend-tile";
import { IncomeSplitRing } from "@/features/plan/components/income/income-split-ring";
import { StatCard, Tile } from "@/features/plan/components/income/income-tile";
import { formatDayDate, shareOf } from "@/features/plan/utils";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanResponse } from "@/types/api";

/**
 * "Pemasukan bulan ini" at a glance. Left: the total with its change
 * against the last cycle, the days until the next cycle and the
 * next income due, over the six-cycle trend. Right: the
 * ring splitting scheduled income from extras, with its legend.
 */
export function IncomeOverview({ plan }: { plan: PlanResponse }) {
  const t = useTranslations("plan");
  const locale = useLocale();
  const { income } = plan;

  const sumOf = (kind: "recurring" | "one_off") =>
    income.entries
      .filter((e) => e.kind === kind)
      .reduce((total, entry) => total + entry.amount, 0);
  const scheduled = sumOf("recurring");
  const extra = sumOf("one_off");
  const scheduledShare = shareOf(scheduled, income.total);
  const extraShare = income.total > 0 ? 100 - scheduledShare : 0;

  const change =
    income.previous_total > 0
      ? Math.round(
          ((income.total - income.previous_total) / income.previous_total) * 100
        )
      : null;
  const TrendIcon = change !== null && change < 0 ? TrendingDown : TrendingUp;

  return (
    <section>
      <h2 className="text-[15px] font-semibold">{t("income.title")}</h2>

      {/* Left: three small tiles over the wide trend tile. Right: the
          split ring, as tall as both rows. */}
      <div className="mt-3.5 grid gap-3 xl:grid-cols-5">
        <div className="flex min-w-0 flex-col gap-3 xl:col-span-3">
          <div className="grid gap-3 md:grid-cols-3">
            <StatCard
              highlighted
              icon={Wallet}
              title={t("income.stats.total")}
              value={formatCurrency(income.total, locale)}
            >
              <TrendIcon size={14} aria-hidden="true" className="shrink-0" />
              <span className="truncate">
                {change === null
                  ? t("income.stats.noPrevious")
                  : change === 0
                    ? t("income.stats.flat")
                    : t(change > 0 ? "income.stats.up" : "income.stats.down", {
                        percent: Math.abs(change),
                      })}
              </span>
            </StatCard>
            <StatCard
              icon={CalendarClock}
              title={t("income.stats.nextCycle")}
              value={t("days", { count: plan.days_to_payday })}
            >
              <span className="truncate">
                {t("income.stats.payday", {
                  date: formatDayDate(plan.next_payday, locale),
                })}
              </span>
            </StatCard>
            <NextIncomeTile income={income} />
          </div>
          <IncomeTrendTile
            income={income}
            cycleStart={plan.cycle_start}
            scheduled={scheduled}
            extra={extra}
          />
        </div>

        <Tile
          icon={ChartPie}
          title={t("income.stats.split")}
          className="items-stretch xl:col-span-2"
        >
          <div className="flex flex-1 items-center justify-center gap-6 pt-4">
            <IncomeSplitRing
              scheduledPercent={scheduledShare}
              label={t("income.stats.percent", { percent: scheduledShare })}
              caption={t("income.recurring")}
            />
            <dl className="flex shrink-0 flex-col gap-4">
              <LegendItem
                dot="bg-primary"
                label={t("income.recurring")}
                percent={t("income.stats.percent", { percent: scheduledShare })}
                amount={formatCurrency(scheduled, locale)}
              />
              <LegendItem
                dot="bg-btn-dark"
                label={t("income.oneOff")}
                percent={t("income.stats.percent", { percent: extraShare })}
                amount={formatCurrency(extra, locale)}
              />
            </dl>
          </div>
        </Tile>
      </div>
    </section>
  );
}

function LegendItem({
  dot,
  label,
  percent,
  amount,
}: {
  dot: string;
  label: string;
  percent: string;
  amount: string;
}) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span aria-hidden="true" className={cn("h-2 w-2 rounded-full", dot)} />
        {label}
      </dt>
      <dd className="mt-0.5 text-xl leading-tight font-medium tabular-nums">
        {percent}
      </dd>
      <dd className="text-xs text-muted-foreground tabular-nums">{amount}</dd>
    </div>
  );
}
