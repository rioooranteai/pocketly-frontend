"use client";

import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { PRIMARY_FILTER_CATEGORIES, useCategoryLabel } from "@/lib/categories";
import {
  addMonths,
  formatMonthLabel,
  type CategoryFilter,
} from "@/features/transactions/list-utils";
import { TRANSACTION_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/api";

interface TransactionsToolbarProps {
  month: Date;
  onMonthChange: (month: Date) => void;
  category: CategoryFilter;
  onCategoryChange: (category: CategoryFilter) => void;
}

const SECONDARY_CATEGORIES = TRANSACTION_CATEGORIES.filter(
  (c) => !PRIMARY_FILTER_CATEGORIES.includes(c)
);

// Every control in the row is 40px tall, so month and chips line up.
// Idle chips are a soft tint, no outline: only the chosen one stands out.
const pill =
  "h-10 shrink-0 rounded-full px-4 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const pillIdle =
  "bg-background/70 text-foreground/80 hover:bg-muted hover:text-foreground";
const pillActive = "bg-foreground text-background";

export function TransactionsToolbar({
  month,
  onMonthChange,
  category,
  onCategoryChange,
}: TransactionsToolbarProps) {
  const t = useTranslations("transactions.toolbar");
  const locale = useLocale();
  const categoryLabel = useCategoryLabel();
  const secondaryActive = SECONDARY_CATEGORIES.includes(category as Category);

  // Narrow: the month on its own full-width line, the chips under it.
  // Wide: one line, month | chips, split by a hairline.
  return (
    <div className="flex min-w-0 flex-col gap-3 @2xl/main:flex-row @2xl/main:items-center @2xl/main:gap-4">
      <div className="flex h-10 w-full shrink-0 items-center justify-between rounded-full border border-border bg-card px-0.5 @2xl/main:w-auto">
        <MonthButton
          label={t("previousMonth")}
          onClick={() => onMonthChange(addMonths(month, -1))}
        >
          <ChevronLeft size={18} />
        </MonthButton>
        <span
          aria-live="polite"
          className="min-w-[124px] px-2 text-center text-sm font-semibold capitalize tabular-nums"
        >
          {formatMonthLabel(month, locale)}
        </span>
        <MonthButton
          label={t("nextMonth")}
          onClick={() => onMonthChange(addMonths(month, 1))}
        >
          <ChevronRight size={18} />
        </MonthButton>
      </div>

      <span
        aria-hidden="true"
        className="hidden h-6 w-px shrink-0 bg-border @2xl/main:block"
      />

      {/* Chips scroll sideways when the row is too narrow to fit them all;
          the right edge fades out to say there's more. The end padding
          keeps that fade over empty space once everything fits. */}
      <div
        role="group"
        aria-label={t("categoryFilter")}
        className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pr-10 scrollbar-none [mask-image:linear-gradient(to_right,#000_calc(100%-2.5rem),transparent)]"
      >
        <FilterChip
          active={category === "all"}
          onClick={() => onCategoryChange("all")}
        >
          {t("all")}
        </FilterChip>
        {PRIMARY_FILTER_CATEGORIES.map((c) => (
          <FilterChip
            key={c}
            active={category === c}
            onClick={() => onCategoryChange(c)}
          >
            {categoryLabel(c)}
          </FilterChip>
        ))}
        <div className="relative shrink-0">
          <label htmlFor="category-more" className="sr-only">
            {t("moreCategoriesLabel")}
          </label>
          <select
            id="category-more"
            value={secondaryActive ? category : ""}
            onChange={(e) =>
              onCategoryChange((e.target.value || "all") as CategoryFilter)
            }
            className={cn(
              pill,
              "appearance-none pr-8",
              secondaryActive ? pillActive : pillIdle
            )}
          >
            <option value="">{t("moreCategories")}</option>
            {SECONDARY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {categoryLabel(c)}
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute right-3 top-1/2 -translate-y-1/2",
              secondaryActive ? "text-background" : "text-foreground"
            )}
          />
        </div>
      </div>
    </div>
  );
}

function MonthButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
    </button>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(pill, active ? pillActive : pillIdle)}
    >
      {children}
    </button>
  );
}
