"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "use-intl";

import { DocumentTitle } from "@/components/shared/i18n/document-title";
import { TopBar } from "@/components/shared/layout/top-bar";
import { PageTabs } from "@/components/shared/navigation/page-tabs";
import {
  WalletBillsPanel,
  WalletIncomePanel,
} from "@/features/plan/components/wallet-panels";
import { TransactionsView } from "@/features/transactions/components/transactions-view";
import { ROUTES } from "@/lib/constants";

const WALLET_TABS = ["expenses", "income", "bills"] as const;
type WalletTab = (typeof WALLET_TABS)[number];

function parseTab(value: string | null): WalletTab {
  return WALLET_TABS.includes(value as WalletTab)
    ? (value as WalletTab)
    : "expenses";
}

/**
 * Dompet: the real money. What went out, what came in, and the bills that
 * have to be paid — composed here because each lives in its own feature
 * (transactions, and the plan's income and bills). Rencana keeps only the
 * planning. The open tab is in the URL (`?tab=`), so links land on it.
 */
export function WalletView() {
  const t = useTranslations("wallet");
  const tTransactions = useTranslations("transactions");
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const tab = parseTab(searchParams.get("tab"));
  const [search, setSearch] = useState("");

  function setTab(next: WalletTab) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "expenses") params.delete("tab");
    else params.set("tab", next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  const tabs = (
    <PageTabs
      tabs={WALLET_TABS.map((id) => ({ id, label: t(`tabs.${id}`) }))}
      value={tab}
      onChange={setTab}
      label={t("tabs.label")}
      idPrefix="wallet-tab"
      panelId="wallet-panel"
    />
  );

  if (tab === "expenses") return <TransactionsView tabs={tabs} />;

  // Searching is for purchases: Enter opens them, filtered.
  function openSearch() {
    const query = search.trim();
    router.push(
      query
        ? `${ROUTES.TRANSACTIONS.LIST}?q=${encodeURIComponent(query)}`
        : ROUTES.TRANSACTIONS.LIST
    );
  }

  return (
    <div className="flex min-h-full min-w-0 flex-col gap-5 pb-24 lg:pb-0">
      <DocumentTitle page="transactions" />
      <TopBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder={tTransactions("searchPlaceholder")}
        onSubmit={openSearch}
      />
      {tabs}
      <div
        role="tabpanel"
        id="wallet-panel"
        aria-labelledby={`wallet-tab-${tab}`}
      >
        {tab === "income" ? <WalletIncomePanel /> : <WalletBillsPanel />}
      </div>
    </div>
  );
}
