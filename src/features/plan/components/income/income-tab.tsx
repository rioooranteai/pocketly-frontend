import { AddIncomeDialog } from "@/features/plan/components/income/add-income-dialog";
import { IncomeListCard } from "@/features/plan/components/income/income-list-card";
import { IncomeOverview } from "@/features/plan/components/income/income-overview";
import { toLocalDate } from "@/features/plan/utils";
import type { PlanResponse } from "@/types/api";

/**
 * Pemasukan: the cycle's total on top, then one list in two segments —
 * scheduled income first, one-off extras under it. New entries of either
 * kind are added through one modal.
 */
export function IncomeTab({ plan }: { plan: PlanResponse }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-[20px] bg-card p-5">
        <IncomeOverview plan={plan} />
      </div>
      <IncomeListCard
        entries={plan.income.entries}
        action={
          <AddIncomeDialog
            defaultDay={toLocalDate(plan.next_payday).getDate()}
          />
        }
      />
    </div>
  );
}
