import { useLocale, useTranslations } from "use-intl";

import { strong } from "@/features/plan/components/form-parts";
import { SectionHeader } from "@/features/plan/components/section-header";
import { SavingsDialog } from "@/features/plan/components/targets/savings-dialog";
import { TargetCard } from "@/features/plan/components/targets/target-card";
import { formatCurrency } from "@/lib/utils";
import type { PlanResponse } from "@/types/api";

/** Tabungan: what is set aside each month, one card per fund. */
export function TargetsTab({ id, plan }: { id: string; plan: PlanResponse }) {
  const t = useTranslations("plan.targets");
  const locale = useLocale();
  const empty = plan.targets.length === 0;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-4 rounded-[20px] bg-card p-5"
    >
      <SectionHeader
        id={`${id}-title`}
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
      />
      {empty ? (
        <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl bg-background/70 px-6 py-10 text-center">
          <div>
            <p className="text-[15px] font-semibold">{t("emptyTitle")}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("emptyHint")}
            </p>
          </div>
          <SavingsDialog plan={plan} />
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
    </section>
  );
}
