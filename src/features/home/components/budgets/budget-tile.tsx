import { MoreVertical } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { getCategoryMeta, useCategoryLabel } from "@/lib/categories";
import { cn, formatCompactCurrency } from "@/lib/utils";
import type { HomeBudgetUsage } from "@/types/api";

/** One budget envelope: what it is, and how much of it is already gone. */
export function BudgetTile({ budget }: { budget: HomeBudgetUsage }) {
  const t = useTranslations("home.budgets");
  const locale = useLocale();
  const categoryLabel = useCategoryLabel();
  // getCategoryMeta, not CATEGORY_META[…]: an unexpected category from
  // the server gets the "others" look instead of crashing the page.
  const { icon: Icon, tileClassName } = getCategoryMeta(budget.category);
  const name = categoryLabel(budget.category);

  return (
    <div className="flex min-w-0 items-center gap-3 rounded-2xl bg-background py-3 pr-2 pl-3">
      <span
        aria-hidden="true"
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px]",
          tileClassName
        )}
      >
        <Icon size={19} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs text-muted-foreground tabular-nums">
          {t("usage", {
            spent: formatCompactCurrency(budget.spent, locale),
            limit: formatCompactCurrency(budget.limit, locale),
          })}
        </p>
        <p className="truncate text-[15px] font-semibold">{name}</p>
      </div>
      {/* Per-budget actions come with the budgets page (Rencana). */}
      <button
        type="button"
        disabled
        aria-label={t("actions", { category: name })}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground"
      >
        <MoreVertical size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
