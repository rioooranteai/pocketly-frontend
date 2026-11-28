import { ArrowDown } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import type { Stage } from "@/features/plan/components/targets/money-map/stages";
import { formatCurrency } from "@/lib/utils";
import type { PlanAllocation } from "@/types/api";

/**
 * Under each step: how much it took from the one before, as a small red
 * chip with what took it. The income has nothing before it, so it shows
 * what is still on its way and what came back out of savings instead.
 */
export function TookLine({
  stage,
  allocation: a,
}: {
  stage: Stage;
  allocation: PlanAllocation;
}) {
  const t = useTranslations("plan.map");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);

  if (stage.key !== "income") {
    return (
      <>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-dashed border-status-stop-strong/50 px-2 py-0.5 font-semibold text-status-stop-strong">
          <ArrowDown size={12} aria-hidden="true" />
          {money(stage.took)}
        </span>
        <span className="truncate text-muted-foreground">
          {t(`took.${stage.key}`)}
        </span>
      </>
    );
  }

  return (
    <>
      <span className="truncate text-muted-foreground">{t("took.income")}</span>
      {/* Income still on its way: shown, never counted until it lands. */}
      {a.income_pending > 0 && (
        <span className="inline-flex shrink-0 items-center rounded-full border border-dashed border-foreground/25 px-2 py-0.5 font-medium text-muted-foreground">
          {t("pending", { amount: money(a.income_pending) })}
        </span>
      )}
      {a.from_savings > 0 && (
        <span className="inline-flex shrink-0 items-center rounded-full border border-dashed border-status-warning-strong/50 px-2 py-0.5 font-medium text-status-warning-strong">
          {t("fromSavings", { amount: money(a.from_savings) })}
        </span>
      )}
    </>
  );
}
