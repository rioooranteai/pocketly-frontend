"use client";

import { BillsSection } from "@/features/plan/components/bills/bills-section";
import { IncomeTab } from "@/features/plan/components/income/income-tab";
import { PlanError } from "@/features/plan/components/plan-error";
import { PlanSkeleton } from "@/features/plan/components/plan-skeleton";
import { usePlan } from "@/features/plan/hooks/use-plan";

/**
 * The parts of the plan's data that live in Dompet, where real money is
 * logged: income (what came in and what is scheduled) and bills & debts
 * (what has to be paid). Rencana keeps the planning — the allocation,
 * savings and wishlist — and reads these figures from the same data.
 */
export function WalletIncomePanel() {
  const { data, isLoading, isError, refetch } = usePlan();
  if (isError) return <PlanError onRetry={() => void refetch()} />;
  if (isLoading || !data) return <PlanSkeleton />;
  return <IncomeTab plan={data} />;
}

export function WalletBillsPanel() {
  const { data, isLoading, isError, refetch } = usePlan();
  if (isError) return <PlanError onRetry={() => void refetch()} />;
  if (isLoading || !data) return <PlanSkeleton />;
  return (
    <BillsSection
      id="wallet-bills"
      allocation={data.allocation}
      daysToPayday={data.days_to_payday}
    />
  );
}
