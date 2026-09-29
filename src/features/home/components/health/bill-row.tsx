import { useLocale, useTranslations } from "use-intl";

import { daysUntil, formatDueDate } from "@/features/home/utils";
import { getCategoryMeta } from "@/lib/categories";
import { cn, formatCurrency } from "@/lib/utils";
import type { HomeBill } from "@/types/api";

/** One upcoming bill: what it is, when it lands, what it costs. */
export function BillRow({ bill }: { bill: HomeBill }) {
  const t = useTranslations("home.bills");
  const locale = useLocale();
  // Safe for a category this client doesn't know (see BudgetTile).
  const { icon: Icon, tileClassName } = getCategoryMeta(bill.category);

  const days = daysUntil(bill.due_date);
  const left =
    days < 0
      ? t("overdue")
      : days === 0
        ? t("dueToday")
        : t("dueLeft", { count: days });

  return (
    <li className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
          tileClassName
        )}
      >
        <Icon size={17} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{bill.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {t("due", { date: formatDueDate(bill.due_date, locale), left })}
        </p>
      </div>
      <span className="shrink-0 text-sm font-semibold tabular-nums">
        {formatCurrency(bill.amount, locale)}
      </span>
    </li>
  );
}
