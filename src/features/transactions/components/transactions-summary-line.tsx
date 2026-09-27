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

/** Markup the summary messages use: the month name and the figures. */
const RICH_TAGS = {
  cap: (chunks: React.ReactNode) => (
    <span className="capitalize">{chunks}</span>
  ),
  strong: (chunks: React.ReactNode) => (
    <span className="font-semibold tabular-nums text-foreground">{chunks}</span>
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
 * Subtitle under the greeting: how many transactions and how much was
 * spent in the selected month, plus the change vs the month before.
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
      <div
        aria-hidden="true"
        className="mt-2 h-4 w-72 max-w-full animate-pulse rounded-full bg-muted"
      />
    );
  }

  if (isError || !transactions) {
    return (
      <p className="mt-1 text-sm text-muted-foreground">{t("unavailable")}</p>
    );
  }

  const label = formatMonthLabel(month, locale);
  const current = monthTotal(transactions, month);
  const previous = monthTotal(transactions, addMonths(month, -1));
  const isThisMonth =
    startOfMonth(new Date()).getTime() === startOfMonth(month).getTime();

  if (current.count === 0) {
    return (
      <p className="mt-1 text-sm text-muted-foreground">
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
    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
      <p>
        {t.rich(isThisMonth ? "thisMonth" : "otherMonth", {
          month: label,
          count: current.count,
          total: formatCurrency(current.total, locale),
          ...RICH_TAGS,
        })}
      </p>

      {change !== null && change !== 0 && (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
            isUp ? "bg-expense/10 text-expense" : "bg-income/10 text-income"
          )}
        >
          {isUp ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          {t("change", { sign: isUp ? "+" : "−", percent: Math.abs(change) })}
        </span>
      )}
    </div>
  );
}
