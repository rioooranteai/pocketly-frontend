import { useTranslations } from "use-intl";

import { TargetCard } from "@/features/plan/components/targets/target-card";
import { TargetsSummary } from "@/features/plan/components/targets/targets-summary";
import type { PlanResponse } from "@/types/api";

/** Target tabungan: the totals across goals, then one card per goal. */
export function TargetsTab({ plan }: { plan: PlanResponse }) {
  const t = useTranslations("plan.targets");

  if (plan.targets.length === 0) {
    return (
      <p className="rounded-[20px] bg-card px-6 py-12 text-center text-sm text-muted-foreground">
        {t("empty")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <TargetsSummary targets={plan.targets} income={plan.allocation.income} />
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {plan.targets.map((target) => (
          <TargetCard key={target.id} target={target} />
        ))}
      </ul>
    </div>
  );
}
