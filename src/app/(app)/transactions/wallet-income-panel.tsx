"use client";

import { useTranslations } from "use-intl";

import { SectionError } from "@/components/shared/feedback/section-error";
import { IncomeTab } from "@/features/income/components/income-tab";
import { PlanSkeleton } from "@/features/plan/components/plan-skeleton";
import { usePlan } from "@/features/plan/hooks/use-plan";

/**
 * Dompet's Pemasukan tab: the income that really came in, read from the
 * plan's data. Scheduled income, bills and debts are set up in Rencana.
 */
export function WalletIncomePanel() {
  const { data, isLoading, isError, refetch } = usePlan();
  const t = useTranslations("plan");
  if (isError) {
    return (
      <SectionError message={t("loadFailed")} onRetry={() => void refetch()} />
    );
  }
  if (isLoading || !data) return <PlanSkeleton />;
  return <IncomeTab plan={data} />;
}
