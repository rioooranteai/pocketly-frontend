import { IncomeCashflowTile } from "@/features/income/components/income-cashflow-tile";
import { IncomeReceivedCard } from "@/features/income/components/income-received-card";
import type { PlanResponse } from "@/types/api";

/**
 * Dompet's income at a glance. Left, on coral: what has come in this
 * cycle and what it is made of. Right, wider: in against out over the
 * last cycles. Stacked when narrow. What is still due, and when, belongs
 * to the schedule in Rencana.
 */
export function IncomeOverview({ plan }: { plan: PlanResponse }) {
  return (
    <div className="grid gap-3 @4xl/main:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <IncomeReceivedCard plan={plan} />
      <IncomeCashflowTile plan={plan} />
    </div>
  );
}
