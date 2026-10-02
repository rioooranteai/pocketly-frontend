import { useLocale, useTranslations } from "use-intl";

import { PlanTabs } from "@/features/plan/components/plan-tabs";
import {
  formatShortDate,
  paydayParts,
  type PlanTab,
} from "@/features/plan/utils";
import type { PlanResponse } from "@/types/api";

/**
 * Rencana's header, one row: the next payday as a date badge, the tabs
 * as pills, and on the right the page title over the pay cycle it covers.
 */
export function PlanHeader({
  tab,
  onTabChange,
  plan,
}: {
  tab: PlanTab;
  onTabChange: (tab: PlanTab) => void;
  plan: PlanResponse | undefined;
}) {
  const t = useTranslations("plan");
  const locale = useLocale();
  const payday = plan ? paydayParts(plan.next_payday, locale) : null;

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-[20px] bg-card/60 px-5 py-4">
      <div
        className="flex items-center gap-4"
        title={t("paydayLabel")}
        aria-label={
          payday
            ? `${t("paydayLabel")}: ${payday.weekday}, ${payday.day} ${payday.month}`
            : undefined
        }
      >
        <span
          aria-hidden="true"
          className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full border border-border bg-card text-[26px] font-medium tabular-nums"
        >
          {payday?.day ?? "–"}
        </span>
        <span aria-hidden="true" className="text-[15px] leading-tight">
          {payday ? (
            <>
              {payday.weekday},
              <br />
              {payday.month}
            </>
          ) : (
            <span className="block h-8 w-16 animate-pulse rounded-lg bg-muted" />
          )}
        </span>
      </div>

      <span aria-hidden="true" className="hidden h-8 w-px bg-border sm:block" />

      <div className="flex min-w-0 items-center gap-2.5">
        <PlanTabs tab={tab} onTabChange={onTabChange} plan={plan} />
      </div>

      <div className="min-w-0 lg:ml-auto lg:pr-2">
        <h1 className="text-[30px] leading-[1.15] font-medium tracking-tight">
          {t("title")}
        </h1>
        {plan ? (
          <p className="text-[26px] leading-[1.15] tracking-tight text-foreground/35">
            {t("cycle", {
              start: formatShortDate(plan.cycle_start, locale),
              end: formatShortDate(plan.cycle_end, locale),
            })}
          </p>
        ) : (
          <div
            aria-hidden="true"
            className="mt-1.5 h-6 w-56 animate-pulse rounded-full bg-muted"
          />
        )}
      </div>
    </div>
  );
}
