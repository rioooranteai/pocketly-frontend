import { useLocale, useTranslations } from "use-intl";

import { strong } from "@/components/shared/plan/form-parts";
import { AddIncomeDialog } from "@/features/income/components/add-income-dialog";
import { IncomeList } from "@/features/income/components/income-list";
import { PlanSection } from "@/components/shared/plan/plan-section";
import { toLocalDate } from "@/lib/dates";
import { formatCurrency } from "@/lib/utils";
import type { PlanResponse } from "@/types/api";

/**
 * Pemasukan rutin: the income the plan is built on — salary, allowance,
 * anything that lands every month. Set up once here; when it comes in,
 * it shows up in Dompet.
 */
export function RecurringIncomeSection({
  id,
  plan,
}: {
  id: string;
  plan: PlanResponse;
}) {
  const t = useTranslations("plan.income");
  const locale = useLocale();
  const recurring = plan.income.entries.filter((e) => e.kind === "recurring");
  const monthly = recurring.reduce((sum, e) => sum + e.amount, 0);
  const add = (
    <AddIncomeDialog
      kind="recurring"
      defaultDay={toLocalDate(plan.next_payday).getDate()}
    />
  );

  return (
    <PlanSection
      id={id}
      title={t("schedule.title")}
      summary={
        recurring.length === 0
          ? undefined
          : t.rich("schedule.summary", {
              amount: formatCurrency(monthly, locale),
              count: recurring.length,
              b: strong,
            })
      }
      action={add}
    >
      {recurring.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          {t("schedule.empty")}
        </p>
      ) : (
        <div className="mt-4">
          <IncomeList entries={recurring} meta="schedule" />
        </div>
      )}
    </PlanSection>
  );
}
