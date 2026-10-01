import { IncomeOverview } from "@/features/plan/components/income/income-overview";
import { PaydayPanel } from "@/features/plan/components/income/payday-panel";
import type { PlanResponse } from "@/types/api";

/** Pemasukan: what came in this cycle, and when the next salary lands. */
export function IncomeTab({ plan }: { plan: PlanResponse }) {
  const salary = plan.income.entries.find((e) => e.kind === "recurring");

  return (
    <div className="flex flex-col gap-4 lg:flex-row">
      <div className="min-w-0 lg:flex-[8]">
        <IncomeOverview income={plan.income} />
      </div>
      <div className="flex min-w-0 lg:flex-[4]">
        <PaydayPanel
          nextPayday={plan.next_payday}
          daysToPayday={plan.days_to_payday}
          salary={salary}
        />
      </div>
    </div>
  );
}
