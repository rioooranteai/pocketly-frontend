import type { Category, TransactionResponse } from "@/types/api";
import { TRANSACTION_CATEGORIES } from "@/lib/constants";
import { DEFAULT_LOCALE, INTL_LOCALE, type Locale } from "@/lib/i18n/config";
import { toDateInputValue } from "@/lib/utils";

export type CategoryFilter = Category | "all";

export interface TransactionFilters {
  /** Any date inside the month to show. */
  month: Date;
  search: string;
  category: CategoryFilter;
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/** "September 2026" */
export function formatMonthLabel(
  date: Date,
  locale: Locale = DEFAULT_LOCALE
): string {
  return date.toLocaleDateString(INTL_LOCALE[locale], {
    month: "long",
    year: "numeric",
  });
}

function matchesCategory(tx: TransactionResponse, category: CategoryFilter) {
  if (category === "all") return true;
  // Categorization may fail on the backend and leave it empty.
  if (category === "uncategorized") {
    return !tx.category || tx.category === "uncategorized";
  }
  return tx.category === category;
}

function matchesSearch(tx: TransactionResponse, query: string) {
  if (!query) return true;
  return (
    tx.description.toLowerCase().includes(query) ||
    tx.items.some((item) => item.name.toLowerCase().includes(query))
  );
}

/**
 * Month + category + search (description or any item name), newest first.
 * Client-side because GET /transactions returns everything at once.
 */
export function filterTransactions(
  transactions: TransactionResponse[],
  { month, search, category }: TransactionFilters
): TransactionResponse[] {
  const query = search.trim().toLowerCase();
  return transactions
    .filter(
      (tx) =>
        isSameMonth(new Date(tx.date), month) &&
        matchesCategory(tx, category) &&
        matchesSearch(tx, query)
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/**
 * "Hari ini · Kamis, 24 Sep", "Kemarin · Rabu, 23 Sep", "Senin, 21 Sep"
 * (or "Today · Thursday, Sep 24" in English). "Today"/"yesterday" come
 * from Intl.RelativeTimeFormat, so every locale gets them for free.
 */
export function formatDayLabel(
  date: Date,
  now: Date = new Date(),
  locale: Locale = DEFAULT_LOCALE
): string {
  const day = date.toLocaleDateString(INTL_LOCALE[locale], {
    weekday: "long",
    day: "numeric",
    month: "short",
    ...(date.getFullYear() !== now.getFullYear() && { year: "numeric" }),
  });

  const key = toDateInputValue(date);
  const yesterday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 1
  );
  const offset =
    key === toDateInputValue(now)
      ? 0
      : key === toDateInputValue(yesterday)
        ? -1
        : null;
  if (offset === null) return day;

  const relative = new Intl.RelativeTimeFormat(INTL_LOCALE[locale], {
    numeric: "auto",
  }).format(offset, "day");
  return `${relative.charAt(0).toUpperCase()}${relative.slice(1)} · ${day}`;
}

export interface DayGroup {
  /** Local `yyyy-mm-dd`. */
  key: string;
  label: string;
  total: number;
  transactions: TransactionResponse[];
}

/**
 * Groups already-sorted transactions by local calendar day, keeping order.
 * `totalsFrom`: where day subtotals come from — pass the full filtered list
 * when grouping one page, so a day split across pages still shows its
 * whole-day total instead of just this page's share.
 */
export function groupByDay(
  transactions: TransactionResponse[],
  now: Date = new Date(),
  totalsFrom: TransactionResponse[] = transactions,
  locale: Locale = DEFAULT_LOCALE
): DayGroup[] {
  const dayTotals = new Map<string, number>();
  for (const tx of totalsFrom) {
    const key = toDateInputValue(new Date(tx.date));
    dayTotals.set(key, (dayTotals.get(key) ?? 0) + tx.total_amount);
  }

  const groups: DayGroup[] = [];
  for (const tx of transactions) {
    const date = new Date(tx.date);
    const key = toDateInputValue(date);
    let group = groups.at(-1);
    if (!group || group.key !== key) {
      group = {
        key,
        label: formatDayLabel(date, now, locale),
        total: dayTotals.get(key) ?? 0,
        transactions: [],
      };
      groups.push(group);
    }
    group.transactions.push(tx);
  }
  return groups;
}

/** Transactions per page on the list. */
export const TRANSACTIONS_PAGE_SIZE = 10;

/** Everything the list view keeps in the URL, so it survives reloads, links and Back. */
export interface TransactionListParams extends TransactionFilters {
  /** 1-based; paginate() clamps it to the pages that exist. */
  page: number;
}

const MONTH_PARAM = /^(\d{4})-(\d{2})$/;

/** `yyyy-mm` of a local date — the `month` URL param. */
function toMonthParam(date: Date): string {
  return toDateInputValue(date).slice(0, 7);
}

/**
 * Reads the list state from the URL. Missing or malformed values fall back
 * to the defaults (this month, no search, all categories, page 1), so a
 * hand-edited or stale link never breaks the page.
 */
export function parseListParams(
  params: URLSearchParams,
  now: Date = new Date()
): TransactionListParams {
  const monthMatch = MONTH_PARAM.exec(params.get("month") ?? "");
  const monthIndex = monthMatch ? Number(monthMatch[2]) - 1 : -1;
  const month =
    monthMatch && monthIndex >= 0 && monthIndex < 12
      ? new Date(Number(monthMatch[1]), monthIndex, 1)
      : startOfMonth(now);

  const rawCategory = params.get("category");
  const category =
    TRANSACTION_CATEGORIES.find((c) => c === rawCategory) ?? "all";

  const page = Number(params.get("page"));

  return {
    month,
    search: params.get("q") ?? "",
    category,
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };
}

/** The URL query for a list state (`?…`, or "" when all defaults). */
export function toListSearch(
  value: TransactionListParams,
  now: Date = new Date()
): string {
  const params = new URLSearchParams();
  const month = toMonthParam(value.month);
  if (month !== toMonthParam(now)) params.set("month", month);
  if (value.search.trim()) params.set("q", value.search);
  if (value.category !== "all") params.set("category", value.category);
  if (value.page > 1) params.set("page", String(value.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}
