"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "use-intl";

import { DocumentTitle } from "@/components/shared/i18n/document-title";
import { TopBar } from "@/components/shared/layout/top-bar";
import { BalanceCheck } from "@/features/home/components/balance/balance-check";
import { AllowanceBanner } from "@/features/home/components/allowance/allowance-banner";
import { TopCategoriesCard } from "@/features/home/components/categories/top-categories-card";
import { HealthPanel } from "@/features/home/components/health/health-panel";
import { HomeError } from "@/features/home/components/home-error";
import { HomeSkeleton } from "@/features/home/components/home-skeleton";
import { PatternCard } from "@/features/home/components/passes/pattern-card";
import { WishlistCard } from "@/features/home/components/passes/wishlist-card";
import { useHome } from "@/features/home/hooks/use-home";
import { ROUTES } from "@/lib/constants";

/**
 * Beranda. The left column reads top to bottom as today → this month →
 * what to watch; the right column holds the slower view of the same
 * money and runs the full height of the page, level with the sidebar.
 */
export function HomeView() {
  const { data, isLoading, isError, refetch } = useHome();
  const t = useTranslations("home");
  const router = useRouter();
  const [search, setSearch] = useState("");

  // Beranda has nothing of its own to search, so Enter hands the query
  // to the transaction list, which does. An empty query just opens it.
  function openSearch() {
    const query = search.trim();
    router.push(
      query
        ? `${ROUTES.TRANSACTIONS.LIST}?q=${encodeURIComponent(query)}`
        : ROUTES.TRANSACTIONS.LIST
    );
  }

  return (
    // min-h-full + flex-1 content: the tall card always reaches the
    // bottom of the main area, level with the sidebar. On a screen tall
    // enough (`fit:`) the page locks to exactly one screen, so there is
    // nothing to scroll; shorter screens scroll as usual.
    <div className="flex min-h-full min-w-0 flex-col gap-4 pb-24 lg:pb-0 fit:h-full fit:min-h-0 fit:overflow-hidden">
      <DocumentTitle page="home" />
      <TopBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder={t("searchPlaceholder")}
        onSubmit={openSearch}
      />

      {isError ? (
        <HomeError onRetry={() => void refetch()} />
      ) : isLoading || !data ? (
        <HomeSkeleton />
      ) : (
        <div className="flex flex-1 flex-col gap-4 lg:flex-row fit:min-h-0">
          <div className="flex min-w-0 flex-col gap-4 lg:flex-[8] fit:min-h-0">
            <AllowanceBanner
              allowance={data.allowance}
              action={<BalanceCheck balance={data.balance} />}
            />
            <TopCategoriesCard categories={data.top_categories} />
            <div className="grid flex-1 gap-4 sm:grid-cols-2 fit:min-h-0">
              <PatternCard
                pattern={data.pattern}
                dailyLimit={data.allowance.daily_limit}
              />
              <WishlistCard wishlist={data.wishlist} />
            </div>
          </div>

          <div className="flex min-w-0 lg:flex-[4] fit:min-h-0">
            <HealthPanel
              health={data.health}
              status={data.allowance.status}
              bills={data.upcoming_bills}
            />
          </div>
        </div>
      )}
    </div>
  );
}
