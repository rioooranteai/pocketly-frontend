import { useLocale, useTranslations } from "use-intl";

import { TargetCard } from "@/features/plan/components/targets/target-card";
import { MoneyMap } from "@/features/plan/components/targets/money-map";
import { SavingsDialog } from "@/features/plan/components/targets/savings-dialog";
import { formatCurrency } from "@/lib/utils";
import type { PlanResponse } from "@/types/api";

/** Where the money goes until payday, then one card per savings fund. */
export function TargetsTab({ plan }: { plan: PlanResponse }) {
  const t = useTranslations("plan.targets");
  const locale = useLocale();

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
      {/* Same frame as Pemasukan: one card, the funds as tiles in it. */}
      <section className="rounded-[20px] bg-card p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[15px] font-semibold">
            {t("title", {
              count: plan.targets.length,
              amount: formatCurrency(plan.allocation.savings, locale),
            })}
          </h2>
          <SavingsDialog plan={plan} />
        </div>
        {plan.targets.length === 0 ? (
          <p className="mt-4 rounded-3xl bg-background/70 px-6 py-12 text-center text-sm text-muted-foreground">
            {t("empty")}
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {plan.targets.map((target) => (
              <TargetCard
                key={target.id}
                target={target}
                cash={{
                  free: Math.max(0, plan.allocation.free),
                  dailyLimit: plan.allocation.daily_limit,
                  daysToPayday: plan.days_to_payday,
                }}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
