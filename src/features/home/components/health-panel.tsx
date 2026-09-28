import { CalendarDays, Flame, Target } from "lucide-react";
import { useTranslations } from "use-intl";

import { StatFigure } from "@/features/home/components/stat-figure";
import { UpcomingBills } from "@/features/home/components/upcoming-bills";
import { STATUS_STYLE } from "@/features/home/status";
import { ringDashArray } from "@/features/home/utils";
import { cn } from "@/lib/utils";
import type { FinancialStatus, HomeBill, HomeHealth } from "@/types/api";

const RING_RADIUS = 52;

/**
 * The slower view of the same money: a score for the month, three plain
 * figures, and the bills that are already spoken for. It runs the full
 * height of the page beside the day's verdict.
 */
export function HealthPanel({
  health,
  status,
  bills,
}: {
  health: HomeHealth;
  status: FinancialStatus;
  bills: HomeBill[];
}) {
  const t = useTranslations("home.health");
  const tStatus = useTranslations("home.status");
  const style = STATUS_STYLE[status];

  const delta =
    health.score_delta > 0
      ? t("delta.up", { points: health.score_delta })
      : health.score_delta < 0
        ? t("delta.down", { points: Math.abs(health.score_delta) })
        : t("delta.flat");

  return (
    <section className="flex min-w-0 flex-1 flex-col rounded-[20px] bg-card p-5">
      <h2 className="text-[15px] font-semibold">{t("title")}</h2>

      <div className="mt-3.5 flex flex-col items-center text-center">
        <div className="relative h-22 w-22 shrink-0">
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="h-full w-full"
          >
            <circle
              cx="60"
              cy="60"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="12"
              className="stroke-muted"
            />
            <circle
              cx="60"
              cy="60"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={ringDashArray(health.score, RING_RADIUS)}
              transform="rotate(-90 60 60)"
              className={style.ring}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl leading-none font-semibold tabular-nums">
              {health.score}
            </span>
            <span className="mt-0.5 text-[10px] text-muted-foreground">
              {t("scoreOf")}
            </span>
          </div>
          <span
            className={cn(
              "absolute -top-0.5 -right-1.5 flex h-[22px] items-center rounded-full px-2.5 text-[11px] font-bold shadow-[0_0_0_3px_var(--card)]",
              style.pill
            )}
          >
            {tStatus(status)}
          </span>
        </div>

        <p className="mt-3 text-sm font-semibold">{delta}</p>
        <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
          {t(`summary.${status}`)}
        </p>
      </div>

      <div className="mt-4 flex justify-between gap-2 border-t border-border px-3 pt-4">
        <StatFigure
          icon={CalendarDays}
          value={String(health.days_to_payday)}
          label={t("stats.payday")}
        />
        <StatFigure
          icon={Flame}
          value={String(health.days_within_limit)}
          label={t("stats.withinLimit")}
        />
        <StatFigure
          icon={Target}
          value={`${health.savings_progress}%`}
          label={t("stats.savings")}
        />
      </div>

      <UpcomingBills bills={bills} />
    </section>
  );
}
