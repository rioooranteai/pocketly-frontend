"use client";

import { IncomeTab } from "@/features/plan/components/income/income-tab";
import { PlanError } from "@/features/plan/components/plan-error";
import { PlanSkeleton } from "@/features/plan/components/plan-skeleton";
import { usePlan } from "@/features/plan/hooks/use-plan";

/**
 * Dompet's Pemasukan tab: the income that really came in, read from the
 * plan's data. Scheduled income, bills and debts are set up in Rencana.
 */
export function WalletIncomePanel() {
  const { data, isLoading, isError, refetch } = usePlan();
  if (isError) return <PlanError onRetry={() => void refetch()} />;
  if (isLoading || !data) return <PlanSkeleton />;
  return <IncomeTab plan={data} />;
}
