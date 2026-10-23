import { CalendarDays, Flame, Target } from "lucide-react";
import { useTranslations } from "use-intl";

import { ScoreRing } from "@/features/home/components/health/score-ring";
import { StatFigure } from "@/features/home/components/health/stat-figure";
import { UpcomingBills } from "@/features/home/components/health/upcoming-bills";
import type { FinancialStatus, HomeBill, HomeHealth } from "@/types/api";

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

  const delta =
    health.score_delta > 0
      ? t("delta.up", { points: health.score_delta })
      : health.score_delta < 0
        ? t("delta.down", { points: Math.abs(health.score_delta) })
        : t("delta.flat");

  return (
    <section className="flex min-w-0 flex-1 flex-col rounded-[20px] bg-card p-5 fit:min-h-0 fit:overflow-y-auto fit:scrollbar-none">
      <h2 className="text-[15px] font-semibold">{t("title")}</h2>

      <div className="mt-3.5 flex flex-col items-center text-center">
        <ScoreRing score={health.score} status={status} />
        <p className="mt-3 text-sm font-semibold">{delta}</p>
        <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
          {t(`summary.${status}`)}
        </p>
      </div>

      {/* Three equal columns, each centred: the figures sit at the same
          spots whatever their width ("27" vs "62%"), which justify-between
          plus side padding can't promise. */}
      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-6">
        <StatFigure
          icon={CalendarDays}
          tone="payday"
          value={String(health.days_to_payday)}
          label={t("stats.payday")}
        />
        <StatFigure
          icon={Flame}
          tone="streak"
          value={String(health.days_within_limit)}
          label={t("stats.withinLimit")}
        />
        <StatFigure
          icon={Target}
          tone="savings"
          value={`${health.savings_progress}%`}
          label={t("stats.savings")}
        />
      </div>

      <UpcomingBills bills={bills} />
    </section>
  );
}
