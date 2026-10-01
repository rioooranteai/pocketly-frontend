"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "use-intl";

import { DocumentTitle } from "@/components/shared/i18n/document-title";
import { TopBar } from "@/components/shared/layout/top-bar";
import { AllocationTab } from "@/features/plan/components/allocation/allocation-tab";
import { IncomeTab } from "@/features/plan/components/income/income-tab";
import { PlanError } from "@/features/plan/components/plan-error";
import { PlanHeader } from "@/features/plan/components/plan-header";
import { PlanSkeleton } from "@/features/plan/components/plan-skeleton";
import { PlanTabs } from "@/features/plan/components/plan-tabs";
import { TargetsTab } from "@/features/plan/components/targets/targets-tab";
import { WishlistTab } from "@/features/plan/components/wishlist/wishlist-tab";
import { usePlan } from "@/features/plan/hooks/use-plan";
import { usePlanTab } from "@/features/plan/hooks/use-plan-tab";
import { ROUTES } from "@/lib/constants";
import type { PlanResponse } from "@/types/api";
import type { PlanTab } from "@/features/plan/utils";

/**
 * Rencana: where the money for the month is decided before it is spent.
 * Four tabs — income, how it is split, savings goals, the wishlist —
 * all read from one `GET /plan`, so switching tabs never waits.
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
      <PlanHeader tab={tab} plan={data} />
      <PlanTabs tab={tab} onTabChange={setTab} plan={data} />

      <div role="tabpanel" id="plan-panel" aria-labelledby={`plan-tab-${tab}`}>
        {isError ? (
          <PlanError onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <PlanSkeleton />
        ) : (
          <TabContent tab={tab} plan={data} />
        )}
      </div>
    </div>
  );
}

function TabContent({ tab, plan }: { tab: PlanTab; plan: PlanResponse }) {
  switch (tab) {
    case "income":
      return <IncomeTab plan={plan} />;
    case "targets":
      return <TargetsTab plan={plan} />;
    case "wishlist":
      return <WishlistTab plan={plan} />;
    default:
      return <AllocationTab plan={plan} />;
  }
}
