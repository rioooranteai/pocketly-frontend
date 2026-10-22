import { useTranslations } from "use-intl";

import { BudgetTile } from "@/features/home/components/budgets/budget-tile";
import type { HomeBudgetUsage } from "@/types/api";

/**
 * The month's biggest envelopes, three at a time. Frames inside a frame:
 * the card groups them, each tile stays a thing of its own.
 */
export function TopBudgetsCard({ budgets }: { budgets: HomeBudgetUsage[] }) {
  const t = useTranslations("home.budgets");

  return (
    <section className="min-w-0 rounded-[20px] bg-card px-5 pt-4 pb-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold">{t("title")}</h2>
        {/* Leads to the budgets page (Rencana), which isn't built yet. */}
        <button
          type="button"
          disabled
          className="text-[13px] font-medium text-primary-strong"
        >
          {t("viewAll")}
        </button>
      </div>

      {budgets.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {budgets.map((budget) => (
            <BudgetTile key={budget.category} budget={budget} />
          ))}
        </div>
      )}
    </section>
  );
}
