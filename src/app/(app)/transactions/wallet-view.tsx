"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "use-intl";

import { DocumentTitle } from "@/components/shared/i18n/document-title";
import { TopBar } from "@/components/shared/layout/top-bar";
import { PageTabs } from "@/components/shared/navigation/page-tabs";
import { WalletIncomePanel } from "@/app/(app)/transactions/wallet-income-panel";
import { TransactionsView } from "@/features/transactions/components/transactions-view";
import { useTransactionListParams } from "@/features/transactions/hooks/use-transaction-list-params";

const WALLET_TABS = ["expenses", "income"] as const;
type WalletTab = (typeof WALLET_TABS)[number];

function parseTab(value: string | null): WalletTab {
  return WALLET_TABS.includes(value as WalletTab)
    ? (value as WalletTab)
    : "expenses";
}

/**
 * Dompet: the log of what really happened — what went out and what came
 * in, bill payments included. Composed here because each lives in its own
 * feature (transactions, and the plan's income). What repeats or is
 * promised — scheduled income, bills, debts — is set up in Rencana.
 * The open tab is in the URL (`?tab=`), so links land on it.
 *
 * The page owns the top bar, the main card and the tab toggle, so only
 * the panel under the toggle changes on a switch: the toggle's pill
 * slides across instead of the whole card being rebuilt.
 */
export function WalletView() {
  const t = useTranslations("wallet");
  const tTransactions = useTranslations("transactions");
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const tab = parseTab(searchParams.get("tab"));
  // Expenses: the search filters the list. Income has nothing to search,
  // so Enter hands the query to the purchases — the list's URL carries no
  // `tab`, so writing it opens Pengeluaran, filtered.
  const list = useTransactionListParams();
  const [incomeQuery, setIncomeQuery] = useState("");
  const search =
    tab === "expenses"
      ? { search: list.search, onSearchChange: list.setSearch }
      : {
          search: incomeQuery,
          onSearchChange: setIncomeQuery,
          onSubmit: () => {
            list.setSearch(incomeQuery.trim());
            setIncomeQuery("");
          },
        };

  function setTab(next: WalletTab) {
    if (next === tab) return;
    const params = new URLSearchParams(searchParams.toString());
    if (next === "expenses") params.delete("tab");
    else params.set("tab", next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  return (
    // min-h-full + flex-1 card: the card always reaches the bottom of the
    // main area, level with the sidebar — even when the list is empty.
    // No bottom padding on lg, so scrolling ends flush with the sidebar too.
    <div className="flex min-h-full min-w-0 flex-col gap-5 pb-24 lg:pb-0">
      <DocumentTitle page="transactions" />
      <TopBar
        {...search}
        searchPlaceholder={tTransactions("searchPlaceholder")}
      />

      <div className="flex flex-1 flex-col overflow-hidden rounded-[20px] bg-card">
        {/* The tabs are the page's title and its switch at once; the open
            tab's bar rests on the hairline under them. */}
        <div className="border-b border-border px-4 pt-5 @2xl/main:px-6">
          <h1 className="sr-only">{t(`tabs.${tab}`)}</h1>
          <PageTabs
            tabs={WALLET_TABS.map((id) => ({ id, label: t(`tabs.${id}`) }))}
            value={tab}
            onChange={setTab}
            label={t("tabs.label")}
            idPrefix="wallet-tab"
            panelId="wallet-panel"
          />
        </div>
        {/* Each panel plays a short entrance as it mounts. Not on this
            wrapper: a transform here would pin the expenses' fixed "Tambah"
            button to the card while it runs. */}
        <div
          role="tabpanel"
          id="wallet-panel"
          aria-labelledby={`wallet-tab-${tab}`}
          className="flex flex-1 flex-col"
        >
          {tab === "expenses" ? (
            <TransactionsView list={list} />
          ) : (
            <div className="animate-content-in motion-reduce:animate-none">
              <WalletIncomePanel />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
