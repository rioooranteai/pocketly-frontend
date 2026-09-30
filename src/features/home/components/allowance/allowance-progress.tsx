import { useLocale, useTranslations } from "use-intl";

import { STATUS_STYLE } from "@/features/home/status";
import { isOverAllowance, usedPercent } from "@/features/home/utils";
import { formatCurrency } from "@/lib/utils";
import type { HomeAllowance } from "@/types/api";

/**
 * The day's spending in one dark pill: the sentence, a mini bar and the
 * share in a white circle. The bar is decoration — the sentence and the
 * percentage already say the same thing.
 */
export function AllowanceProgress({ allowance }: { allowance: HomeAllowance }) {
  const t = useTranslations("home.allowance");
  const locale = useLocale();
  const { daily_limit: limit, spent_today: spent } = allowance;
  const percent = usedPercent(spent, limit);

  return (
    <div className="flex h-12 max-w-full min-w-0 items-center gap-3.5 rounded-full bg-btn-dark py-1.5 pr-1.5 pl-5">
      <span className="truncate text-sm font-medium tabular-nums">
        {isOverAllowance(spent, limit)
          ? t("over", { amount: formatCurrency(spent - limit, locale) })
          : t("used", {
              spent: formatCurrency(spent, locale),
              limit: formatCurrency(limit, locale),
            })}
      </span>

      {/* SVG width attributes, not an inline style (see ARCHITECTURE.md,
          Charts). */}
      <svg
        aria-hidden="true"
        className="hidden h-1.5 w-[120px] shrink-0 sm:block"
      >
        <rect width="100%" height="6" rx="3" className="fill-white/20" />
        <rect
          width={`${percent}%`}
          height="6"
          rx="3"
          className={STATUS_STYLE[allowance.status].bar}
        />
      </svg>

      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-foreground tabular-nums">
        {t("usedShare", { percent })}
      </span>
    </div>
  );
}
