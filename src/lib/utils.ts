import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

import { DEFAULT_LOCALE, INTL_LOCALE, type Locale } from "@/lib/i18n/config";

/**
 * Custom color tokens defined via `@theme` in globals.css (design
 * system colors like `bg-primary`, `bg-sidebar`, `text-income`, etc).
 * twMerge doesn't know about them out of the box, so without this it
 * can't tell e.g. `bg-neutral-900` and `bg-sidebar` conflict — both
 * would survive a merge instead of the later one winning.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: [
        "background",
        "foreground",
        "card",
        "card-foreground",
        "popover",
        "popover-foreground",
        "primary",
        "primary-hover",
        "primary-foreground",
        "primary-strong",
        "secondary",
        "secondary-foreground",
        "muted",
        "muted-foreground",
        "accent",
        "accent-foreground",
        "destructive",
        "destructive-foreground",
        "border",
        "input",
        "ring",
        "income",
        "income-foreground",
        "expense",
        "expense-foreground",
        "chart-1",
        "chart-2",
        "chart-3",
        "chart-4",
        "chart-5",
        "heat-0",
        "heat-1",
        "heat-2",
        "heat-3",
        "heat-4",
        "sidebar",
        "sidebar-foreground",
        "sidebar-primary",
        "sidebar-primary-foreground",
        "sidebar-accent",
        "sidebar-accent-foreground",
        "sidebar-border",
        "sidebar-ring",
        "sidebar-destructive",
        "category-food",
        "category-food-foreground",
        "category-transportation",
        "category-transportation-foreground",
        "category-shopping",
        "category-shopping-foreground",
        "category-entertainment",
        "category-entertainment-foreground",
        "category-bills",
        "category-bills-foreground",
        "category-health",
        "category-health-foreground",
        "category-others",
        "category-others-foreground",
        "btn-dark",
        "btn-dark-hover",
        "status-safe",
        "status-safe-tint",
        "status-safe-strong",
        "status-safe-hero",
        "status-safe-bar",
        "status-warning",
        "status-warning-tint",
        "status-warning-strong",
        "status-warning-hero",
        "status-warning-bar",
        "status-stop",
        "status-stop-tint",
        "status-stop-strong",
        "status-stop-hero",
        "status-stop-bar",
        "surface-warning",
        "surface-safe",
      ],
    },
  },
});

/**
 * Merge Tailwind CSS classes safely.
 * Combines clsx for conditional classes + twMerge to handle Tailwind conflicts.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * IDR amount in the UI language's number style — always rupiah.
 * Example: 15000 -> "Rp 15.000" (id), "Rp 15,000" (en)
 */
export function formatCurrency(
  amount: number,
  locale: Locale = DEFAULT_LOCALE
): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: "currency",
    currency: "IDR",
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Short IDR for chart axes and tight tiles.
 * Example: 3250000 -> "Rp 3,3 jt" (id), "Rp 3.3M" (en)
 */
export function formatCompactCurrency(
  amount: number,
  locale: Locale = DEFAULT_LOCALE
): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: "currency",
    currency: "IDR",
    currencyDisplay: "narrowSymbol",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount);
}

/** A number with a fixed count of decimals, e.g. 12.5 -> "12,5" (id). */
export function formatDecimal(
  value: number,
  locale: Locale = DEFAULT_LOCALE,
  fractionDigits = 1
): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

/**
 * Format a date as `yyyy-mm-dd` in the user's LOCAL timezone, for
 * `<input type="date">`. Not `toISOString().slice(0, 10)` — that's UTC,
 * which in WIB (UTC+7) gives yesterday's date before 07:00.
 */
export function toDateInputValue(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Full RFC 3339 timestamp in the user's LOCAL timezone, with its offset —
 * the format the API requires for dates (a bare yyyy-mm-dd is rejected).
 * Example: "2026-09-25T12:30:00+07:00"
 */
export function toRfc3339(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? "+" : "-";
  const abs = Math.abs(offset);
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  return `${toDateInputValue(date)}T${time}${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

/**
 * Get initials from a full name for avatar fallback.
 * Example: "Mark Johnson" -> "MJ", "Rio" -> "R"
 */
export function getInitials(name?: string | null): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  const initials = parts.slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "");
  return initials.join("") || "?";
}
