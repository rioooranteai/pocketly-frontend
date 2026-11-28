import { useLocale, useTranslations } from "use-intl";

import { strong } from "@/features/plan/components/form-parts";
import { AddIncomeDialog } from "@/features/plan/components/income/add-income-dialog";
import { IncomeList } from "@/features/plan/components/income/income-list";
import { SectionHeader } from "@/features/plan/components/section-header";
import { toLocalDate } from "@/features/plan/utils";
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
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-4 rounded-[20px] bg-card p-5"
    >
      <SectionHeader
        id={`${id}-title`}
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
      />
      {recurring.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          {t("schedule.empty")}
        </p>
      ) : (
        <div className="mt-4">
          <IncomeList entries={recurring} meta="schedule" />
        </div>
      )}
    </section>
  );
}
