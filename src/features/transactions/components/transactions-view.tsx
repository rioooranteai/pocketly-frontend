"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Camera, Plus } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import {
  AddTransactionModal,
  type AddTransactionStart,
} from "@/features/transactions/components/add-transaction-modal";
import { TransactionDetailSheet } from "@/features/transactions/components/transaction-detail-sheet";
import { TransactionList } from "@/features/transactions/components/transaction-list";
import { TransactionsDailyChart } from "@/features/transactions/components/transactions-daily-chart";
import { TransactionsToolbar } from "@/features/transactions/components/transactions-toolbar";
import { TransactionsSummaryLine } from "@/features/transactions/components/transactions-summary-line";
import type { useTransactionListParams } from "@/features/transactions/hooks/use-transaction-list-params";
import { useTransactions } from "@/features/transactions/hooks/use-transactions";
import {
  filterTransactions,
  formatMonthLabel,
  groupByDay,
  TRANSACTIONS_PAGE_SIZE,
} from "@/features/transactions/list-utils";
import { paginate } from "@/lib/pagination";

/** Month, search, category and page of the list, and their setters. */
export type TransactionListState = ReturnType<typeof useTransactionListParams>;

/**
 * Dompet's "Pengeluaran" tab: every purchase logged. It fills Dompet's
 * main card under the tabs; the page around it (top bar, card, tabs) is
 * Dompet's, so the tabs stay put while the panel changes. `list` comes
 * from the page too, because the top bar's search is part of it.
 */
export function TransactionsView({ list }: { list: TransactionListState }) {
  const t = useTranslations("transactions");
  const locale = useLocale();
  const { data, isLoading, isError, refetch } = useTransactions();

  const { month, search, category, page, setMonth, setCategory, setPage } =
    list;
  const listTopRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // `?add=scan|manual` opens the add flow straight away — Beranda's
  // balance check links here to log what was missed.
  const searchParams = useSearchParams();
  const [addStart, setAddStart] = useState<AddTransactionStart | null>(null);
  // `&bill=` (from "Catat bayar" in Rencana): log that bill's payment.
  const [addBill, setAddBill] = useState<string | undefined>(undefined);
  useEffect(() => {
    const add = searchParams.get("add");
    if (add !== "scan" && add !== "manual") return;
    // Let the page settle first, then pop the form in — not a jump cut.
    // The param is dropped so a reload doesn't open it again.
    const bill = searchParams.get("bill") ?? undefined;
    const timer = window.setTimeout(() => {
      setAddBill(add === "manual" ? bill : undefined);
      setAddStart(add);
      const url = new URL(window.location.href);
      url.searchParams.delete("add");
      url.searchParams.delete("bill");
      window.history.replaceState(null, "", url);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchParams]);

  const isFiltered = search.trim() !== "" || category !== "all";
  const visible = filterTransactions(data ?? [], { month, search, category });
  // paginate() clamps the page, e.g. after deleting a page's last row.
  const pageSlice = paginate(visible, page, TRANSACTIONS_PAGE_SIZE);
  const groups = groupByDay(pageSlice.items, new Date(), visible, locale);
  // Read from the query cache so edits/deletes refresh the open sheet.
  const selected = data?.find((tx) => tx.id === selectedId) ?? null;

  function changePage(next: number) {
    setPage(next);
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      {/* scroll-mt: paging lands just above the header, not flush against the edge. */}
      <div
        ref={listTopRef}
        className="flex flex-1 scroll-mt-4 animate-content-in flex-col motion-reduce:animate-none"
      >
        {/* The month on a coral card, built like Pemasukan's: the figures
            and the adding buttons on top, the month day by day on a white
            panel. */}
        <div className="px-4 pt-5 @2xl/main:px-6">
          <div className="rounded-3xl bg-primary p-2 text-white">
            <div className="flex items-start justify-between gap-4 px-3 pt-3 pb-4 @2xl/main:px-4">
              <div className="min-w-0">
                <TransactionsSummaryLine
                  transactions={data}
                  month={month}
                  isLoading={isLoading}
                  isError={isError}
                />
              </div>
              <div className="hidden shrink-0 gap-2 lg:flex">
                <Button
                  size="lg"
                  className="gap-2 rounded-full bg-white px-5 text-foreground hover:bg-white/90"
                  onClick={() => setAddStart("scan")}
                >
                  <Camera size={16} />
                  {t("scanReceipt")}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="gap-2 rounded-full border-transparent bg-btn-dark px-5 text-white hover:bg-btn-dark/90 hover:text-white"
                  onClick={() => setAddStart("manual")}
                >
                  <Plus size={16} />
                  {t("addManual")}
                </Button>
              </div>
            </div>
            {data && (
              <TransactionsDailyChart transactions={data} month={month} />
            )}
          </div>
        </div>

        <div className="px-4 pt-5 pb-4 @2xl/main:px-6">
          <TransactionsToolbar
            month={month}
            onMonthChange={setMonth}
            category={category}
            onCategoryChange={setCategory}
          />
        </div>
        {/* Inset frame, a lighter tint of the page background, holding the list. */}
        <div className="flex flex-1 flex-col px-1.5 pb-1.5 @md/main:px-3 @md/main:pb-3 @2xl/main:px-4 @2xl/main:pb-4">
          <div className="flex flex-1 flex-col overflow-hidden rounded-2xl bg-background/60">
            <TransactionList
              groups={groups}
              isLoading={isLoading}
              isError={isError}
              onRetry={() => refetch()}
              onSelect={(tx) => setSelectedId(tx.id)}
              monthLabel={formatMonthLabel(month, locale)}
              isFiltered={isFiltered}
              pagination={{ ...pageSlice, onPageChange: changePage }}
            />
          </div>
        </div>
      </div>

      {/* Mobile: one FAB → method picker (desktop has both CTAs in the header). */}
      <Button
        className="fixed bottom-6 right-4 z-40 h-14 gap-2 rounded-full px-6 text-[15px] font-semibold shadow-lg lg:hidden"
        onClick={() => setAddStart("choose")}
      >
        <Plus size={18} />
        {t("addButton")}
      </Button>

      <TransactionDetailSheet
        transaction={selected}
        onClose={() => setSelectedId(null)}
      />

      {addStart && (
        <AddTransactionModal
          startAt={addStart}
          billId={addBill}
          onClose={() => {
            setAddStart(null);
            setAddBill(undefined);
          }}
        />
      )}
    </>
  );
}
