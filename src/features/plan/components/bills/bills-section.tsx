"use client";

import { useId, useState } from "react";
import { AlertTriangle, ChevronDown, RefreshCw } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { groupBills, unpaidTotal } from "@/features/plan/bills-utils";
import { AddBillDialog } from "@/features/plan/components/bills/add-bill-dialog";
import { BillRow } from "@/features/plan/components/bills/bill-row";
import { BillsSummaryPanel } from "@/features/plan/components/bills/bills-summary-panel";
import { strong } from "@/features/plan/components/form-parts";
import { SectionHeader } from "@/features/plan/components/section-header";
import { useBills } from "@/features/plan/hooks/use-bills";
import { daysUntil } from "@/lib/dates";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanAllocation } from "@/types/api";

/**
 * Tagihan & utang, the first thing the income pays for: one list of what
 * is still to pay, by due date, with what is already paid folded away —
 * a debt shows up once, on its bill, with how far it has come — and
 * beside it a summary of the month and of the debts in total.
 */
export function BillsSection({
  id,
  allocation,
  daysToPayday,
}: {
  id: string;
  allocation: PlanAllocation;
  daysToPayday: number;
}) {
  const t = useTranslations("plan.bills");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const { data, isLoading, isError, refetch } = useBills();
  const [showPaid, setShowPaid] = useState(false);
  const paidListId = useId();

  const frame = "scroll-mt-4 rounded-[20px] bg-card p-5";

  if (isLoading) {
    return (
      <section
        id={id}
        aria-busy="true"
        aria-label={t("loading")}
        className={frame}
      >
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      </section>
    );
  }

  if (isError || !data) {
    return (
      <section
        id={id}
        role="alert"
        className={cn(
          frame,
          "flex flex-col items-center gap-3 py-12 text-center"
        )}
      >
        <AlertTriangle size={24} aria-hidden="true" className="text-expense" />
        <p className="text-sm">{t("loadFailed")}</p>
        <Button
          variant="outline"
          className="gap-2 rounded-full"
          onClick={() => void refetch()}
        >
          <RefreshCw size={16} aria-hidden="true" />
          {tCommon("tryAgain")}
        </Button>
      </section>
    );
  }

  const { open, paid } = groupBills(data.bills);
  const late = open.filter((b) => daysUntil(b.due_date) < 0).length;
  const amount = formatCurrency(unpaidTotal(data.bills), locale);
  const alert = (chunks: React.ReactNode) => (
    <span className="font-semibold text-status-stop-strong">{chunks}</span>
  );
  const debtOf = (debtId: string | null) =>
    data.debts.find((d) => d.id === debtId);

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={frame}>
      <SectionHeader
        id={`${id}-title`}
        title={t("title")}
        summary={
          open.length === 0
            ? t("allPaid")
            : late > 0
              ? t.rich("summaryLate", { amount, late, b: strong, alert })
              : t.rich("summary", { amount, b: strong })
        }
        action={
          <AddBillDialog allocation={allocation} daysToPayday={daysToPayday} />
        }
      />

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="min-w-0 rounded-2xl bg-background/70 p-2">
          <h3 className="sr-only">{t("open")}</h3>
          {open.length > 0 && (
            <ul className="flex flex-col gap-1">
              {open.map((bill) => (
                <BillRow
                  key={bill.id}
                  bill={bill}
                  debt={debtOf(bill.debt_id)}
                />
              ))}
            </ul>
          )}
          {paid.length > 0 && (
            <>
              <button
                type="button"
                aria-expanded={showPaid}
                aria-controls={paidListId}
                onClick={() => setShowPaid((v) => !v)}
                className="mt-1 flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-[13px] font-medium text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                {t("paidToggle", { count: paid.length })}
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className={cn(
                    "transition-transform motion-reduce:transition-none",
                    showPaid && "rotate-180"
                  )}
                />
              </button>
              {showPaid && (
                <ul id={paidListId} className="flex flex-col gap-1">
                  {paid.map((bill) => (
                    <BillRow
                      key={bill.id}
                      bill={bill}
                      debt={debtOf(bill.debt_id)}
                    />
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        <BillsSummaryPanel bills={data.bills} debts={data.debts} late={late} />
      </div>
    </section>
  );
}
