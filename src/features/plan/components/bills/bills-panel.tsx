"use client";

import { useState } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { groupBills, type BillKindFilter } from "@/features/plan/bills-utils";
import { BillGroup } from "@/features/plan/components/bills/bill-group";
import { BillKindChips } from "@/features/plan/components/bills/bill-kind-chips";
import { DebtPanel } from "@/features/plan/components/bills/debt-panel";
import { useBills } from "@/features/plan/hooks/use-bills";

/**
 * Tagihan & utang: this cycle's bills, filterable by kind and grouped
 * by urgency, beside the installments and debts they pay down.
 */
export function BillsPanel() {
  const t = useTranslations("plan.bills");
  const tCommon = useTranslations("common");
  const { data, isLoading, isError, refetch } = useBills();
  const [kind, setKind] = useState<BillKindFilter>("all");

  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label={t("loading")}
        className="flex flex-col gap-4 lg:flex-row"
      >
        <div className="h-80 animate-pulse rounded-2xl bg-muted lg:flex-[7]" />
        <div className="h-80 animate-pulse rounded-2xl bg-muted lg:flex-[5]" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 rounded-[20px] bg-card px-6 py-16 text-center"
      >
        <AlertTriangle size={24} aria-hidden="true" className="text-expense" />
        <p className="text-sm">{t("loadFailed")}</p>
        <Button
          variant="outline"
          className="gap-2 rounded-full"
          onClick={() => void refetch()}
        >
          <RefreshCw size={16} />
          {tCommon("tryAgain")}
        </Button>
      </div>
    );
  }

  const shown =
    kind === "all" ? data.bills : data.bills.filter((b) => b.kind === kind);
  const groups = groupBills(shown);

  return (
    <div className="flex flex-col gap-4 rounded-[20px] bg-card p-5 lg:flex-row">
      <div className="min-w-0 lg:flex-[7]">
        <BillKindChips bills={data.bills} value={kind} onChange={setKind} />
        {shown.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">{t("empty")}</p>
        ) : (
          <>
            <BillGroup
              tone="late"
              title={t("groups.overdue")}
              bills={groups.overdue}
            />
            <BillGroup title={t("groups.unpaid")} bills={groups.unpaid} />
            <BillGroup title={t("groups.paid")} bills={groups.paid} />
          </>
        )}
      </div>
      <DebtPanel debts={data.debts} />
    </div>
  );
}
