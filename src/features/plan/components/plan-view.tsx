"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "use-intl";

import { DocumentTitle } from "@/components/shared/i18n/document-title";
import { TopBar } from "@/components/shared/layout/top-bar";
import { PlanError } from "@/features/plan/components/plan-error";
import { PlanHeader } from "@/features/plan/components/plan-header";
import { PlanSkeleton } from "@/features/plan/components/plan-skeleton";
import { AllocationTab } from "@/features/plan/components/allocation-tab";
import { usePlan } from "@/features/plan/hooks/use-plan";
import { ROUTES } from "@/lib/constants";

/**
 * Rencana: everything the plan is built on and where the money is meant
 * to go — scheduled income, bills and debts, savings and the wishlist —
 * set up once and rarely changed. What really happens to the money is
 * logged in Dompet; the plan is measured against it.
 */
export function PlanView() {
  const { data, isLoading, isError, refetch } = usePlan();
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
      <PlanHeader plan={data} />

      {isError ? (
        <PlanError onRetry={() => void refetch()} />
      ) : isLoading || !data ? (
        <PlanSkeleton />
      ) : (
        <AllocationTab plan={data} />
      )}
    </div>
  );
}
