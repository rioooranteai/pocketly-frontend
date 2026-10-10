import { useTranslations } from "use-intl";

import { TargetCard } from "@/features/plan/components/targets/target-card";
import { MoneyMap } from "@/features/plan/components/targets/money-map";
import type { PlanResponse } from "@/types/api";

/** Alokasi: where the money goes until payday, then one card per allocation. */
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
      <MoneyMap
        allocation={plan.allocation}
        wishlistTotal={plan.wishlist.items.reduce(
          (sum, i) => sum + i.amount,
          0
        )}
        daysToPayday={plan.days_to_payday}
      />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {plan.targets.map((target) => (
          <TargetCard key={target.id} target={target} />
        ))}
      </ul>
    </div>
  );
}
