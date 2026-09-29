import { TrendingUp } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import {
  PassCard,
  PassCardEmpty,
} from "@/features/home/components/passes/pass-card";
import { PatternIllustration } from "@/features/home/components/passes/pattern-illustration";
import { formatShortDate } from "@/features/home/utils";
import { useCategoryLabel } from "@/lib/categories";
import { formatCurrency } from "@/lib/utils";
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
    <PassCard
      surface="warning"
      icon={TrendingUp}
      // Between the header row and the "Kalau lanjut" row.
      illustration={
        <PatternIllustration className="-right-2 top-[54px] bottom-[68px]" />
      }
      label={t("label")}
      actionsLabel={t("actions")}
    >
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
              current: formatCurrency(pattern.current_amount, locale),
              usual: formatCurrency(pattern.usual_amount, locale),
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
            {/* Setting a limit needs the budgets page (Rencana). */}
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
        <PassCardEmpty title={t("empty")} hint={t("emptyHint")} />
      )}
    </PassCard>
  );
}
