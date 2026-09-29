"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { useTranslations } from "use-intl";

import { DocumentTitle } from "@/components/shared/i18n/document-title";
import { TopBar } from "@/components/shared/layout/top-bar";
import { Button } from "@/components/ui/button";
import { AllowanceBanner } from "@/features/home/components/allowance-banner";
import { HealthPanel } from "@/features/home/components/health-panel";
import { HomeSkeleton } from "@/features/home/components/home-skeleton";
import { PatternCard } from "@/features/home/components/pattern-card";
import { StatusPill } from "@/features/home/components/status-pill";
import { TopBudgetsCard } from "@/features/home/components/top-budgets-card";
import { WishlistCard } from "@/features/home/components/wishlist-card";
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
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [search, setSearch] = useState("");

  return (
    // min-h-full + flex-1 content: the tall card always reaches the
    // bottom of the main area, level with the sidebar.
    <div className="flex min-h-full min-w-0 flex-col gap-4 pb-24 lg:pb-0">
      <DocumentTitle page="home" />
      <TopBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder={t("searchPlaceholder")}
        // Beranda has nothing of its own to search, so Enter hands the
        // query to the transaction list, which does.
        onSubmit={() =>
          router.push(
            `${ROUTES.TRANSACTIONS.LIST}?q=${encodeURIComponent(search.trim())}`
          )
        }
        right={data ? <StatusPill status={data.allowance.status} /> : undefined}
      />

      {isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-[20px] bg-card px-6 py-12 text-center"
        >
          <AlertCircle className="text-expense" aria-hidden="true" />
          <p className="text-sm text-foreground">{t("loadFailed")}</p>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            {tCommon("tryAgain")}
          </Button>
        </div>
      ) : isLoading || !data ? (
        <HomeSkeleton />
      ) : (
        <div className="flex flex-1 flex-col gap-4 lg:flex-row">
          <div className="flex min-w-0 flex-col gap-4 lg:flex-[8]">
            <AllowanceBanner allowance={data.allowance} />
            <TopBudgetsCard budgets={data.top_budgets} />
            <div className="grid flex-1 gap-4 sm:grid-cols-2">
              <PatternCard pattern={data.pattern} />
              <WishlistCard wishlist={data.wishlist} />
            </div>
          </div>

          <div className="flex min-w-0 lg:flex-[4]">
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
