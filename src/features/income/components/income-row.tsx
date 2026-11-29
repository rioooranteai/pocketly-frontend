import { Banknote, ChevronRight, PenLine } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { formatDayDate } from "@/lib/dates";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanIncomeEntry } from "@/types/api";

/** One income entry: what it is, when it lands or came in, how much. */
export function IncomeRow({
  entry,
  meta,
  onSelect,
}: {
  entry: PlanIncomeEntry;
  /** The monthly schedule (Rencana) or the date it came in (Dompet). */
  meta: "schedule" | "date";
  /** Opens the entry's detail panel. */
  onSelect: (entry: PlanIncomeEntry) => void;
}) {
  const t = useTranslations("plan.income");
  const locale = useLocale();
  const recurring = entry.kind === "recurring";
  const Icon = recurring ? Banknote : PenLine;
  const date = formatDayDate(entry.received_on, locale);

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(entry)}
        className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-card/70 focus-visible:bg-card/70 focus-visible:outline-none @2xl/main:gap-3.5 @2xl/main:px-6"
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
            recurring
              ? "bg-category-bills text-category-bills-foreground"
              : "bg-category-transportation text-category-transportation-foreground"
          )}
        >
          <Icon size={18} />
        </span>
        {/* The amount sits on the name's line (see TransactionRow). */}
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <p className="min-w-0 truncate text-sm font-medium">{entry.name}</p>
            <span className="shrink-0 text-[15px] font-semibold text-status-safe-strong tabular-nums">
              +{formatCurrency(entry.amount, locale)}
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {meta === "schedule" && entry.day_of_month !== null
              ? t("recurringMeta", {
                  source: t(`sources.${entry.source}`),
                  day: entry.day_of_month,
                })
              : t("oneOffMeta", { source: t(`sources.${entry.source}`), date })}
          </p>
        </div>
        <ChevronRight
          size={16}
          aria-hidden="true"
          className="hidden shrink-0 text-muted-foreground @md/main:block"
        />
      </button>
    </li>
  );
}
