import { useTranslations } from "use-intl";

import { AddIncomeDialog } from "@/features/income/components/add-income-dialog";
import { IncomeList } from "@/features/income/components/income-list";
import { IncomeOverview } from "@/features/income/components/income-overview";
import { toLocalDate } from "@/lib/dates";
import type { PlanResponse } from "@/types/api";

/**
 * Dompet's Pemasukan: the money that really came in this cycle — the
 * cycle's total on top, then every entry that landed, newest first.
 * Scheduled income still on its way isn't here; it is set up in Rencana.
 */
export function IncomeTab({ plan }: { plan: PlanResponse }) {
  const t = useTranslations("plan.income");
  const received = plan.income.entries
    .filter((entry) => entry.received)
    .sort((a, b) => b.received_on.localeCompare(a.received_on));

  return (
    // Sits inside Dompet's main card: the overview, a hairline, the log.
    <div className="flex flex-col divide-y divide-border">
      <div className="p-5 @2xl/main:px-6">
        <IncomeOverview plan={plan} />
      </div>
      <section className="p-5 @2xl/main:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[15px] font-semibold">{t("log.title")}</h2>
          <AddIncomeDialog
            kind="one_off"
            defaultDay={toLocalDate(plan.next_payday).getDate()}
          />
        </div>
        {received.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">{t("log.empty")}</p>
        ) : (
          <div className="mt-3.5">
            <IncomeList entries={received} meta="date" />
          </div>
        )}
      </section>
    </div>
  );
}
