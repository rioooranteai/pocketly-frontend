import { Plus } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import {
  formatDayDate,
  formatShortDate,
  type PlanTab,
} from "@/features/plan/utils";
import type { PlanResponse } from "@/types/api";

/**
 * Page title, the pay cycle the plan covers, and the one action that
 * fits the open tab (the money split is computed, so it has none).
 * Adding things comes with editing (not built yet), so the action is
 * shown but disabled, like Beranda's pending buttons.
 */
export function PlanHeader({
  tab,
  plan,
}: {
  tab: PlanTab;
  plan: PlanResponse | undefined;
}) {
  const t = useTranslations("plan");
  const locale = useLocale();

  return (
    <div className="flex flex-wrap items-end justify-between gap-3 px-1 pt-1">
      <div className="min-w-0">
        <h1 className="text-[28px] font-bold tracking-tight">{t("title")}</h1>
        {plan ? (
          <p className="mt-1 text-sm text-muted-foreground">
            {t("cycle", {
              start: formatShortDate(plan.cycle_start, locale),
              end: formatShortDate(plan.cycle_end, locale),
              payday: formatDayDate(plan.next_payday, locale),
            })}
          </p>
        ) : (
          <div
            aria-hidden="true"
            className="mt-2 h-4 w-72 max-w-full animate-pulse rounded-full bg-card"
          />
        )}
      </div>
      {tab !== "allocation" && (
        <Button
          disabled
          title={t("soon")}
          className="h-11 gap-2 rounded-full px-5 font-semibold"
        >
          <Plus size={16} aria-hidden="true" />
          {t(`actions.${tab}`)}
        </Button>
      )}
    </div>
  );
}
