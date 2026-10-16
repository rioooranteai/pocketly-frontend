import { useLocale, useTranslations } from "use-intl";

import { DebtCard } from "@/features/plan/components/bills/debt-card";
import { formatCurrency } from "@/lib/utils";
import type { Debt } from "@/types/api";

/**
 * Cicilan & utang: the loans behind the installment and debt bills —
 * how much is left and when each one is done.
 */
export function DebtPanel({ debts }: { debts: Debt[] }) {
  const t = useTranslations("plan.bills.debts");
  const locale = useLocale();
  const remaining = debts.reduce((sum, d) => sum + d.remaining, 0);

  return (
    <aside
      aria-labelledby="debts-title"
      className="flex min-w-0 flex-col rounded-2xl bg-background/60 p-4 lg:flex-[5]"
    >
      <h2 id="debts-title" className="text-[15px] font-semibold">
        {t("title")}
      </h2>
      {debts.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t("total", { amount: formatCurrency(remaining, locale) })}
          </p>
          <ul className="mt-3 flex flex-col gap-2.5">
            {debts.map((debt) => (
              <DebtCard key={debt.id} debt={debt} />
            ))}
          </ul>
        </>
      )}
      <p className="mt-auto pt-3 text-xs leading-relaxed text-muted-foreground">
        {t("note")}
      </p>
    </aside>
  );
}
