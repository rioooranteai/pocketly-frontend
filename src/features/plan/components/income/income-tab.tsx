import { useTranslations } from "use-intl";

import { AddIncomeDialog } from "@/features/plan/components/income/add-income-dialog";
import { IncomeList } from "@/features/plan/components/income/income-list";
import { IncomeOverview } from "@/features/plan/components/income/income-overview";
import { toLocalDate } from "@/features/plan/utils";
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
    <div className="flex flex-col gap-4">
      <div className="rounded-[20px] bg-card p-5">
        <IncomeOverview plan={plan} />
      </div>
      <section className="rounded-[20px] bg-card p-5">
        <div className="flex items-center justify-between gap-3">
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
