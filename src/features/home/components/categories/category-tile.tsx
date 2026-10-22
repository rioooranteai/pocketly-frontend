import { useLocale, useTranslations } from "use-intl";

import { getCategoryMeta, useCategoryLabel } from "@/lib/categories";
import { cn, formatCurrency } from "@/lib/utils";
import type { HomeCategorySpend } from "@/types/api";

/** One category: what it is, how much went to it, over how many buys. */
export function CategoryTile({ spend }: { spend: HomeCategorySpend }) {
  const t = useTranslations("home.categories");
  const locale = useLocale();
  const categoryLabel = useCategoryLabel();
  // getCategoryMeta, not CATEGORY_META[…]: an unexpected category from
  // the server gets the "others" look instead of crashing the page.
  const { icon: Icon, tileClassName } = getCategoryMeta(spend.category);

  return (
    <div className="flex min-w-0 items-center gap-3 rounded-2xl bg-background py-3 pr-3 pl-3">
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
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[15px] font-semibold">
            {categoryLabel(spend.category)}
          </p>
          {/* The share as a short badge, so no sentence has to be cut off. */}
          <span className="shrink-0 rounded-full bg-card px-2 py-0.5 text-[11px] font-semibold tabular-nums">
            <span aria-hidden="true">{t("share", { share: spend.share })}</span>
            <span className="sr-only">
              {t("shareLabel", { share: spend.share })}
            </span>
          </span>
        </div>
        <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2 tabular-nums">
          <span className="text-[15px] font-semibold">
            {formatCurrency(spend.amount, locale)}
          </span>
          <span className="text-xs text-muted-foreground">
            {t("count", { count: spend.count })}
          </span>
        </p>
      </div>
    </div>
  );
}
