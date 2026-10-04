import { Hourglass } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { StatCard } from "@/features/plan/components/income/income-tile";
import { daysUntil } from "@/features/plan/utils";
import { formatCurrency } from "@/lib/utils";
import type { PlanIncome } from "@/types/api";

/** The next scheduled income still on its way this cycle. */
export function NextIncomeTile({ income }: { income: PlanIncome }) {
  const t = useTranslations("plan.income.stats");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);
  const next = income.entries
    .filter((e) => !e.received)
    .sort((a, b) => a.received_on.localeCompare(b.received_on))[0];
  const nextDays = next ? daysUntil(next.received_on) : 0;

  return (
    <StatCard
      icon={Hourglass}
      title={t("next")}
      value={next ? money(next.amount) : t("nextNone")}
    >
      <span className="truncate">
        {!next
          ? t("nextNoneHint")
          : nextDays <= 0
            ? t("nextToday", {
                name: next.name,
              })
            : t("nextWhen", {
                name: next.name,
                count: nextDays,
              })}
      </span>
    </StatCard>
  );
}
