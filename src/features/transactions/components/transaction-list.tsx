"use client";

import { Fragment } from "react";
import { AlertTriangle, ChevronRight, Receipt, RefreshCw } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { CategoryTile } from "@/features/transactions/components/category-badge";
import {
  ListMessage,
  ListSkeleton,
} from "@/features/transactions/components/transaction-list-states";
import { useCategoryLabel } from "@/lib/categories";
import type { DayGroup } from "@/features/transactions/list-utils";
import { formatCurrency } from "@/lib/utils";
import type { TransactionResponse } from "@/types/api";

interface TransactionListProps {
  groups: DayGroup[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onSelect: (transaction: TransactionResponse) => void;
  /** e.g. "September 2026" — used in the empty state. */
  monthLabel: string;
  /** Search or category filter active: empty means "no match", not "no data". */
  isFiltered: boolean;
  /** Range + page controls shown under the rows. */
  pagination: {
    page: number;
    totalPages: number;
    from: number;
    to: number;
    total: number;
    onPageChange: (page: number) => void;
  };
}

export function TransactionList({
  groups,
  isLoading,
  isError,
  onRetry,
  onSelect,
  monthLabel,
  isFiltered,
  pagination,
}: TransactionListProps) {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <section
      aria-label={t("transactions.list.label")}
      className="flex min-h-[320px] flex-1 flex-col"
    >
      {isLoading ? (
        <ListSkeleton />
      ) : isError ? (
        <ListMessage
          role="alert"
          icon={<AlertTriangle size={24} />}
          iconClassName="bg-category-health text-category-health-foreground"
          title={t("transactions.list.errorTitle")}
          description={t("transactions.list.errorDescription")}
        >
          <Button
            variant="outline"
            className="gap-2 rounded-full"
            onClick={onRetry}
          >
            <RefreshCw size={16} />
            {t("common.tryAgain")}
          </Button>
        </ListMessage>
      ) : groups.length === 0 ? (
        isFiltered ? (
          <ListMessage
            icon={<Receipt size={24} />}
            title={t("transactions.list.noMatchTitle")}
            description={t("transactions.list.noMatchDescription")}
          />
        ) : (
          <ListMessage
            icon={<Receipt size={24} />}
            title={t("transactions.list.emptyTitle", { month: monthLabel })}
            description={t("transactions.list.emptyDescription")}
          />
        )
      ) : (
        <div className="pb-3">
          {groups.map((group, i) => (
            <Fragment key={group.key}>
              {i > 0 && (
                <div className="mx-4 mt-1.5 h-px bg-foreground/10 md:mx-6" />
              )}
              <h2 className="flex justify-between px-4 pb-1.5 pt-3.5 text-xs font-semibold tracking-wide text-muted-foreground md:px-6">
                <span>{group.label}</span>
                <span className="tabular-nums">
                  {formatCurrency(group.total, locale)}
                </span>
              </h2>
              <ul>
                {group.transactions.map((tx) => (
                  <li key={tx.id}>
                    <TransactionRow transaction={tx} onSelect={onSelect} />
                  </li>
                ))}
              </ul>
            </Fragment>
          ))}
          <div className="mt-2 flex flex-col items-center gap-2 border-t border-foreground/10 px-4 pt-3 sm:flex-row sm:justify-between md:px-6">
            <p className="text-xs tabular-nums text-muted-foreground">
              {t("transactions.list.range", {
                from: pagination.from,
                to: pagination.to,
                total: pagination.total,
              })}
            </p>
            {pagination.totalPages > 1 && (
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={pagination.onPageChange}
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function TransactionRow({
  transaction: tx,
  onSelect,
}: {
  transaction: TransactionResponse;
  onSelect: (transaction: TransactionResponse) => void;
}) {
  const t = useTranslations("common");
  const locale = useLocale();
  const categoryLabel = useCategoryLabel();

  return (
    <button
      type="button"
      onClick={() => onSelect(tx)}
      className="flex w-full items-center gap-3.5 px-4 py-2.5 text-left transition-colors hover:bg-card/70 focus-visible:bg-card/70 focus-visible:outline-none md:px-6"
    >
      <CategoryTile category={tx.category} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">
          {tx.description}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {tx.bill_id ? (
            t("billPayment")
          ) : (
            <>
              {categoryLabel(tx.category)} ·{" "}
              {t("itemCount", { count: tx.items.length })}
            </>
          )}
        </p>
      </div>
      <span className="text-[15px] font-semibold tabular-nums text-foreground">
        {formatCurrency(tx.total_amount, locale)}
      </span>
      <ChevronRight
        size={16}
        aria-hidden="true"
        className="text-muted-foreground"
      />
    </button>
  );
}
