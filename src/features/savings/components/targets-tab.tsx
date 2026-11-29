import { useLocale, useTranslations } from "use-intl";

import { strong } from "@/components/shared/plan/form-parts";
import {
  PlanSection,
  PlanSectionEmpty,
} from "@/components/shared/plan/plan-section";
import { SavingsDialog } from "@/features/savings/components/savings-dialog";
import { TargetCard } from "@/features/savings/components/target-card";
import { formatCurrency } from "@/lib/utils";
import type { PlanResponse } from "@/types/api";

/** Tabungan: what is set aside each month, one card per fund. */
export function TargetsTab({ id, plan }: { id: string; plan: PlanResponse }) {
  const t = useTranslations("plan.targets");
  const locale = useLocale();
  const empty = plan.targets.length === 0;

  return (
    <PlanSection
      id={id}
      title={t("heading")}
      summary={
        empty
          ? undefined
          : t.rich("summary", {
              amount: formatCurrency(plan.allocation.savings, locale),
              count: plan.targets.length,
              b: strong,
            })
      }
      action={empty ? undefined : <SavingsDialog plan={plan} />}
    >
      {empty ? (
        <PlanSectionEmpty
          title={t("emptyTitle")}
          hint={t("emptyHint")}
          action={<SavingsDialog plan={plan} />}
        />
      ) : (
        <ul className="mt-4 grid gap-3 @xl/main:grid-cols-2 @4xl/main:grid-cols-3 @6xl/main:grid-cols-4">
          {plan.targets.map((target) => (
            <TargetCard
              key={target.id}
              target={target}
              cash={{
                // Only money really still there: the plan minus what Dompet spent.
                free: Math.max(0, plan.allocation.remaining),
                dailyLimit: plan.allocation.daily_limit,
                daysToPayday: plan.days_to_payday,
              }}
            />
          ))}
        </ul>
      )}
    </PlanSection>
  );
}
