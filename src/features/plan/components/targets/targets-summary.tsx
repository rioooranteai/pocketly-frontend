import { useLocale, useTranslations } from "use-intl";

import { formatMonth, shareOf } from "@/features/plan/utils";
import { formatCurrency } from "@/lib/utils";
import type { PlanTarget } from "@/types/api";

/** Three figures: saved so far, the monthly deposit, the main goal. */
export function TargetsSummary({
  targets,
  income,
}: {
  targets: PlanTarget[];
  income: number;
}) {
  const t = useTranslations("plan.targets");
  const locale = useLocale();
  const saved = targets.reduce((sum, x) => sum + x.saved, 0);
  const goal = targets.reduce((sum, x) => sum + x.goal, 0);
  const deposit = targets.reduce((sum, x) => sum + x.monthly_deposit, 0);
  const primary = targets.find((x) => x.is_primary);

  return (
    <section className="grid gap-4 rounded-[20px] bg-card p-5 sm:grid-cols-3">
      <Figure
        label={t("saved")}
        value={formatCurrency(saved, locale)}
        note={t("savedOf", {
          goal: formatCurrency(goal, locale),
          count: targets.length,
        })}
      />
      <Figure
        label={t("deposit")}
        value={formatCurrency(deposit, locale)}
        note={t("depositNote", { percent: shareOf(deposit, income) })}
        divided
      />
      <Figure
        label={t("primary")}
        value={
          primary
            ? t("percent", { percent: shareOf(primary.saved, primary.goal) })
            : "—"
        }
        note={
          primary
            ? t("primaryNote", {
                name: primary.name,
                month: formatMonth(primary.projected_month, locale),
              })
            : t("noPrimary")
        }
        divided
      />
    </section>
  );
}

function Figure({
  label,
  value,
  note,
  divided = false,
}: {
  label: string;
  value: string;
  note: string;
  divided?: boolean;
}) {
  return (
    <div
      className={divided ? "sm:border-l sm:border-border sm:pl-4" : undefined}
    >
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-[28px] leading-tight font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>
    </div>
  );
}
