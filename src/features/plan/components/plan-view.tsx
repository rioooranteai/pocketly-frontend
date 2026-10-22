"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "use-intl";

import { DocumentTitle } from "@/components/shared/i18n/document-title";
import { TopBar } from "@/components/shared/layout/top-bar";
import { IncomeTab } from "@/features/plan/components/income/income-tab";
import { CycleCloseBanner } from "@/features/plan/components/cycle-close";
import { PlanError } from "@/features/plan/components/plan-error";
import { PlanHeader } from "@/features/plan/components/plan-header";
import { PlanSkeleton } from "@/features/plan/components/plan-skeleton";
import { AllocationTab } from "@/features/plan/components/allocation-tab";
import { usePlan } from "@/features/plan/hooks/use-plan";
import { usePlanTab } from "@/features/plan/hooks/use-plan-tab";
import { ROUTES } from "@/lib/constants";

/**
 * Rencana: where the money is decided before it is spent. Two tabs —
 * what comes in, and where it goes (bills, savings, the wishlist, in the
 * money map's order).
 */
export function PlanView() {
  const { data, isLoading, isError, refetch } = usePlan();
  const { tab, setTab } = usePlanTab();
  const t = useTranslations("plan");
  const router = useRouter();
  const [search, setSearch] = useState("");

  // Like Beranda: nothing here to search, so Enter opens the transactions.
  function openSearch() {
    const query = search.trim();
    router.push(
      query
        ? `${ROUTES.TRANSACTIONS.LIST}?q=${encodeURIComponent(query)}`
        : ROUTES.TRANSACTIONS.LIST
    );
  }

  return (
    <div className="flex min-h-full min-w-0 flex-col gap-4 pb-24 lg:pb-0">
      <DocumentTitle page="plan" />
      <TopBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder={t("searchPlaceholder")}
        onSubmit={openSearch}
      />
      <PlanHeader tab={tab} onTabChange={setTab} plan={data} />
      {data?.cycle_close && (
        <CycleCloseBanner close={data.cycle_close} targets={data.targets} />
      )}

      <div role="tabpanel" id="plan-panel" aria-labelledby={`plan-tab-${tab}`}>
        {isError ? (
          <PlanError onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <PlanSkeleton />
        ) : tab === "income" ? (
          <IncomeTab plan={data} />
        ) : (
          <AllocationTab plan={data} />
        )}
      </div>
    </div>
  );
}
