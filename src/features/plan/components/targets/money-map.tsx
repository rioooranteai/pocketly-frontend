"use client";

import { useLocale, useTranslations } from "use-intl";

import { StageColumns } from "@/features/plan/components/targets/money-map/stage-columns";
import { StageRows } from "@/features/plan/components/targets/money-map/stage-rows";
import {
  moneyMapStages,
  type StageKey,
} from "@/features/plan/components/targets/money-map/stages";
import { PlanActual } from "@/features/plan/components/targets/plan-actual";
import { WhyButton } from "@/features/plan/components/why-button";
import { shareOf } from "@/features/plan/utils";
import { formatCurrency } from "@/lib/utils";
import type { PlanAllocation } from "@/types/api";

/**
 * "Alokasi uang" as a funnel, step by step: the income, what is left
 * after bills and debts, after savings, and after the wishlist — the
 * money still left over. Every step says how much it took from the one
 * before. Clicking a step jumps to its section below; on phones the steps
 * stack as rows. The reasoning sits behind "Kenapa?".
 */
export function MoneyMap({
  allocation: a,
  sections,
  wishlistTotal,
  daysToPayday,
}: {
  allocation: PlanAllocation;
  /** Ids of the sections below, one per column, for it to jump to. */
  sections: Record<StageKey, string>;
  /** What the wishlist would cost if everything on it were bought. */
  wishlistTotal: number;
  daysToPayday: number;
}) {
  const t = useTranslations("plan.map");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);
  const { start, free, stages } = moneyMapStages(a, wishlistTotal);

  function jump(key: StageKey) {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    document.getElementById(sections[key])?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <section className="rounded-[20px] bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold">{t("title")}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("summary", {
              percent: shareOf(a.bills + a.savings, a.income),
              income: money(a.income),
            })}
          </p>
        </div>
        <WhyButton title={t("title")} className="shrink-0 pt-1">
          <p>{t("why.order")}</p>
          <p>{t("why.savings")}</p>
          <p>{t("why.wishlist", { free: money(free) })}</p>
          {a.income_pending > 0 && (
            <p>
              {t("why.pending", {
                amount: money(a.income_pending),
                after: money(
                  Math.floor(
                    (free + a.income_pending) / Math.max(1, daysToPayday)
                  )
                ),
              })}
            </p>
          )}
        </WhyButton>
      </div>

      <StageRows stages={stages} start={start} allocation={a} onJump={jump} />
      <StageColumns
        stages={stages}
        start={start}
        allocation={a}
        onJump={jump}
      />

      <PlanActual allocation={a} />
    </section>
  );
}
