import { Flame } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import {
  buildCalendarWeeks,
  formatDayLong,
  weekdayLabels,
  type HeatLevel,
} from "@/features/dashboard/utils";
import { cn, formatCurrency } from "@/lib/utils";
import type { DailyTotal } from "@/types/api";

const LEVEL_FILL: Record<HeatLevel, string> = {
  0: "bg-heat-0",
  1: "bg-heat-1",
  2: "bg-heat-2",
  3: "bg-heat-3",
  4: "bg-heat-4",
};

/**
 * Row 4, left (ref: "13 Days" widget) — the logging streak plus a
 * five-week calendar. Each dot is a day; darker = more spent.
 */
export function ActivityCalendar({
  daily,
  streak,
}: {
  daily: DailyTotal[];
  streak: number;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const weeks = buildCalendarWeeks(daily);

  /** One day's summary: "Sab, 26 Sep: Rp 85.000 · 3 transaksi". */
  function describe(date: string, total: number, count: number) {
    const day = formatDayLong(date, locale);
    const amount = formatCurrency(total, locale);
    return `${day}: ${amount} · ${t("common.transactionCount", { count })}`;
  }

  return (
    <DashboardCard
      title={t("dashboard.calendar.title")}
      description={t("dashboard.calendar.description")}
      className="lg:col-span-5"
      action={
        <div className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-sm font-semibold text-foreground">
          <Flame size={15} className="text-primary" aria-hidden="true" />
          {t("dashboard.calendar.streak", { count: streak })}
        </div>
      }
    >
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {weekdayLabels(locale).map((day) => (
          <span key={day} className="pb-1 text-[11px] text-muted-foreground">
            {day}
          </span>
        ))}
        {weeks
          .flat()
          .map((cell, i) =>
            cell === null ? (
              <span key={`pad-${i}`} aria-hidden="true" />
            ) : (
              <span
                key={cell.date}
                role={cell.isFuture ? undefined : "img"}
                title={
                  cell.isFuture
                    ? undefined
                    : describe(cell.date, cell.total, cell.count)
                }
                aria-label={
                  cell.isFuture
                    ? undefined
                    : describe(cell.date, cell.total, cell.count)
                }
                aria-hidden={cell.isFuture || undefined}
                className={cn(
                  "mx-auto aspect-square w-full max-w-7 rounded-full",
                  cell.isFuture
                    ? "border border-border"
                    : LEVEL_FILL[cell.level],
                  cell.isToday &&
                    "ring-2 ring-foreground ring-offset-2 ring-offset-card"
                )}
              />
            )
          )}
      </div>

      <div className="mt-4 flex items-center justify-end gap-1.5 text-[11px] text-muted-foreground">
        <span>{t("dashboard.calendar.none")}</span>
        <span className="h-3 w-3 rounded-full bg-heat-0" />
        <span className="ml-2">{t("dashboard.calendar.less")}</span>
        {([1, 2, 3, 4] as const).map((level) => (
          <span
            key={level}
            className={cn("h-3 w-3 rounded-full", LEVEL_FILL[level])}
          />
        ))}
        <span>{t("dashboard.calendar.more")}</span>
      </div>
    </DashboardCard>
  );
}
