"use client";

import { useTranslations } from "use-intl";

import { DocumentTitle } from "@/components/shared/i18n/document-title";
import { SectionError } from "@/components/shared/feedback/section-error";
import { TopBar } from "@/components/shared/layout/top-bar";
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

  return (
    <div className="flex min-h-full min-w-0 flex-col gap-4 pb-24 lg:pb-0">
      <DocumentTitle page="plan" />
      <TopBar />
      {/* One card for the whole plan: the header, then each section,
          split by hairlines rather than gaps. */}
      <div className="flex flex-col divide-y divide-border rounded-[20px] bg-card">
        <PlanHeader plan={data} />
        {isError ? (
          <div className="p-5">
            <SectionError
              message={t("loadFailed")}
              onRetry={() => void refetch()}
            />
          </div>
        ) : isLoading || !data ? (
          <PlanSkeleton />
        ) : (
          <AllocationTab plan={data} />
        )}
      </div>
    </div>
  );
}
