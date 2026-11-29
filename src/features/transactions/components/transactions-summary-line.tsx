"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import {
  addMonths,
  filterTransactions,
  formatMonthLabel,
  startOfMonth,
} from "@/features/transactions/list-utils";
import { cn, formatCurrency } from "@/lib/utils";
import type { TransactionResponse } from "@/types/api";

interface TransactionsSummaryLineProps {
  transactions: TransactionResponse[] | undefined;
  month: Date;
  isLoading: boolean;
  isError: boolean;
}

/** Markup the summary messages use: the month name. */
const RICH_TAGS = {
  cap: (chunks: React.ReactNode) => (
    <span className="capitalize">{chunks}</span>
  ),
};

function monthTotal(transactions: TransactionResponse[], month: Date) {
  const list = filterTransactions(transactions, {
    month,
    search: "",
    category: "all",
  });
  return {
    count: list.length,
    total: list.reduce((sum, tx) => sum + tx.total_amount, 0),
  };
}

/**
 * On Pengeluaran's coral card, laid out like Pemasukan's: how many
 * transactions as the title, what the month cost as the figure, its change
 * vs the month before beside it. White on coral passes for large type
 * only, so every line here is large, and the change sits on a white pill.
 * Ignores search/category so it always describes the whole month.
 */
export function TransactionsSummaryLine({
  transactions,
  month,
  isLoading,
  isError,
}: TransactionsSummaryLineProps) {
  const t = useTranslations("transactions.summary");
  const locale = useLocale();

  if (isLoading) {
    return (
      <div aria-hidden="true" className="flex flex-col gap-2.5">
        <span className="h-6 w-44 max-w-full animate-pulse rounded-full bg-white/25" />
        <span className="h-11 w-64 max-w-full animate-pulse rounded-full bg-white/25" />
      </div>
    );
  }

  if (isError || !transactions) {
    return <p className="text-xl font-semibold">{t("unavailable")}</p>;
  }

  const label = formatMonthLabel(month, locale);
  const current = monthTotal(transactions, month);
  const previous = monthTotal(transactions, addMonths(month, -1));
  const isThisMonth =
    startOfMonth(new Date()).getTime() === startOfMonth(month).getTime();

  if (current.count === 0) {
    return (
      <p className="text-xl font-semibold text-pretty">
        {t.rich("empty", { month: label, ...RICH_TAGS })}
      </p>
    );
  }

  const change =
    previous.total > 0
      ? Math.round(((current.total - previous.total) / previous.total) * 100)
      : null;
  const isUp = change !== null && change > 0;

  return (
    <div>
      <p className="text-xl font-semibold tabular-nums">
        {t.rich(isThisMonth ? "thisMonth" : "otherMonth", {
          month: label,
          count: current.count,
          ...RICH_TAGS,
        })}
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <p className="text-[36px] leading-tight font-semibold tracking-tight tabular-nums @2xl/main:text-[42px]">
          {formatCurrency(current.total, locale)}
        </p>
        {change !== null && change !== 0 && (
          <span
            className={cn(
              // A white pill, so the small text reads in its status
              // colour's strong step (more spent is the bad way).
              "inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[13px] font-semibold tabular-nums",
              isUp ? "text-status-stop-strong" : "text-status-safe-strong"
            )}
          >
            {isUp ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {t("change", {
              sign: isUp ? "+" : "−",
              percent: Math.abs(change),
            })}
          </span>
        )}
      </div>
    </div>
  );
}
