"use client";

import { useTranslations } from "use-intl";

import { SectionError } from "@/components/shared/feedback/section-error";
import { IncomeTab } from "@/features/income/components/income-tab";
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
  if (isLoading || !data) {
    // Inside Dompet's white card, so the placeholders take the inset tint.
    return (
      <div
        aria-busy="true"
        aria-label={t("loading")}
        className="flex flex-col gap-4 p-5 @2xl/main:px-6"
      >
        <div className="h-64 animate-pulse rounded-3xl bg-background/70" />
        <div className="h-40 animate-pulse rounded-3xl bg-background/70" />
      </div>
    );
  }
  return <IncomeTab plan={data} />;
}
