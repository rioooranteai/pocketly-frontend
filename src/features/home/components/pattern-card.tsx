import { Coffee, MoreVertical, TrendingUp } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { formatShortDate } from "@/features/home/utils";
import { useCategoryLabel } from "@/lib/categories";
import { formatCompactCurrency } from "@/lib/utils";
import type { HomePattern } from "@/types/api";

/**
 * A habit caught early, while it is still cheap to change: what went up,
 * by how much, and what it costs if it keeps going. The card carries an
 * action, so noticing and fixing happen in the same place.
 */
export function PatternCard({ pattern }: { pattern: HomePattern | null }) {
  const t = useTranslations("home.pattern");
  const locale = useLocale();
  const categoryLabel = useCategoryLabel();

  return (
    <section className="relative flex min-w-0 flex-col overflow-hidden rounded-[20px] bg-surface-warning px-5 pt-4 pb-5 text-foreground">
      <Coffee
        aria-hidden="true"
        strokeWidth={1.2}
        className="pointer-events-none absolute -right-6 top-10 h-36 w-36 opacity-10"
      />

      <div className="relative flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-btn-dark text-surface-warning"
        >
          <TrendingUp size={16} />
        </span>
        <span className="flex-1 text-[13px] font-semibold">{t("label")}</span>
        <button
          type="button"
          disabled
          aria-label={t("actions")}
          className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-white/35"
        >
          <MoreVertical size={16} aria-hidden="true" />
        </button>
      </div>

      {pattern ? (
        <>
          <p className="relative mt-3.5 text-[26px] leading-tight font-bold tracking-tight">
            {t("title", {
              item: pattern.item,
              percent: pattern.increase_percent,
            })}
          </p>
          <p className="relative mt-1 text-[13px] text-foreground/70">
            {t("comparison", {
              current: formatCompactCurrency(pattern.current_amount, locale),
              usual: formatCompactCurrency(pattern.usual_amount, locale),
            })}
          </p>

          <div className="relative mt-auto flex items-end justify-between gap-3 pt-3.5">
            <div className="min-w-0">
              <p className="text-xs text-foreground/70">{t("ifContinues")}</p>
              <p className="mt-0.5 text-[15px] font-bold">
                {t("projection", {
                  budget: categoryLabel(pattern.projected_budget),
                  date: formatShortDate(pattern.projected_empty_date, locale),
                })}
              </p>
            </div>
            <button
              type="button"
              disabled
              className="h-9.5 shrink-0 rounded-full bg-btn-dark px-3.5 text-[13px] font-semibold text-white"
            >
              {t("setLimit")}
            </button>
          </div>
        </>
      ) : (
        <div className="relative mt-3.5">
          <p className="text-[22px] leading-tight font-bold tracking-tight">
            {t("empty")}
          </p>
          <p className="mt-1 text-[13px] text-foreground/70">
            {t("emptyHint")}
          </p>
        </div>
      )}
    </section>
  );
}
