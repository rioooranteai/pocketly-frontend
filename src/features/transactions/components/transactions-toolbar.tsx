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

const pill =
  "h-9 shrink-0 rounded-full px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const pillIdle = "border border-border bg-card text-foreground hover:bg-muted";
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

  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex shrink-0 items-center gap-0.5 rounded-full border border-border bg-card p-1">
        <MonthButton
          label={t("previousMonth")}
          onClick={() => onMonthChange(addMonths(month, -1))}
        >
          <ChevronLeft size={18} />
        </MonthButton>
        <span
          aria-live="polite"
          className="min-w-[124px] px-2 text-center text-sm font-semibold capitalize"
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

      {/* Chips scroll sideways when the row is too narrow to fit them all. */}
      <div
        role="group"
        aria-label={t("categoryFilter")}
        className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto scrollbar-none"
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
      className="flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
