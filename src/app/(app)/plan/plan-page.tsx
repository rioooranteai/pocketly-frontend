"use client";

import { useTranslations } from "use-intl";

import { DocumentTitle } from "@/components/shared/i18n/document-title";
import { SectionError } from "@/components/shared/feedback/section-error";
import { TopBar } from "@/components/shared/layout/top-bar";
import { useTransactionSearch } from "@/components/shared/layout/use-transaction-search";
import { PlanHeader } from "@/features/plan/components/plan-header";
import { PlanSkeleton } from "@/features/plan/components/plan-skeleton";
import { AllocationTab } from "@/app/(app)/plan/allocation-tab";
import { usePlan } from "@/features/plan/hooks/use-plan";

/**
 * Rencana: everything the plan is built on and where the money is meant
 * to go — scheduled income, bills and debts, savings and the wishlist —
 * set up once and rarely changed. What really happens to the money is
 * logged in Dompet; the plan is measured against it.
 */
export function PlanView() {
  const { data, isLoading, isError, refetch } = usePlan();
  const t = useTranslations("plan");
  // Like Beranda: nothing here to search, so Enter opens the transactions.
  const search = useTransactionSearch();

  return (
    <div className="flex min-h-full min-w-0 flex-col gap-4 pb-24 lg:pb-0">
      <DocumentTitle page="plan" />
      <TopBar {...search} searchPlaceholder={t("searchPlaceholder")} />
      <PlanHeader plan={data} />

      {isError ? (
        <SectionError
          message={t("loadFailed")}
          onRetry={() => void refetch()}
        />
      ) : isLoading || !data ? (
        <PlanSkeleton />
      ) : (
        <AllocationTab plan={data} />
      )}
    </div>
  );
}
