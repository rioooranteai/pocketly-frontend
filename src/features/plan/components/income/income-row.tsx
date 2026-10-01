import { Banknote, MoreVertical, PenLine } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { formatDayDate } from "@/features/plan/utils";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanIncomeEntry } from "@/types/api";

/** One income entry: what it is, when it came in, how much. */
export function IncomeRow({ entry }: { entry: PlanIncomeEntry }) {
  const t = useTranslations("plan.income");
  const locale = useLocale();
  const recurring = entry.kind === "recurring";
  const Icon = recurring ? Banknote : PenLine;
  const date = formatDayDate(entry.received_on, locale);

  return (
    <li className="flex items-center gap-3 rounded-2xl bg-background/70 p-3">
      <span
        aria-hidden="true"
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
          recurring
            ? "bg-category-bills text-category-bills-foreground"
            : "bg-category-transportation text-category-transportation-foreground"
        )}
      >
        <Icon size={18} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{entry.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {recurring && entry.day_of_month !== null
            ? t("recurringMeta", { day: entry.day_of_month, date })
            : t("oneOffMeta", { date })}
        </p>
      </div>
      <span className="shrink-0 text-[15px] font-semibold tabular-nums">
        {formatCurrency(entry.amount, locale)}
      </span>
      {/* Edit/delete come with editing. */}
      <button
        type="button"
        disabled
        aria-label={t("actions", { name: entry.name })}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground"
      >
        <MoreVertical size={16} aria-hidden="true" />
      </button>
    </li>
  );
}
