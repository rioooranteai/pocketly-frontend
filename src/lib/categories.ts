import {
  Car,
  CircleHelp,
  HeartPulse,
  ShoppingBag,
  Tag,
  Ticket,
  Utensils,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { useTranslations } from "use-intl";

import type { Category } from "@/types/api";

/** Look only — the display name comes from the `categories` catalog. */
export interface CategoryMeta {
  icon: LucideIcon;
  /** Tile classes: tinted fill + icon color (tokens in globals.css). */
  tileClassName: string;
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  food: {
    icon: Utensils,
    tileClassName: "bg-category-food text-category-food-foreground",
  },
  transportation: {
    icon: Car,
    tileClassName:
      "bg-category-transportation text-category-transportation-foreground",
  },
  shopping: {
    icon: ShoppingBag,
    tileClassName: "bg-category-shopping text-category-shopping-foreground",
  },
  entertainment: {
    icon: Ticket,
    tileClassName:
      "bg-category-entertainment text-category-entertainment-foreground",
  },
  bills: {
    icon: Zap,
    tileClassName: "bg-category-bills text-category-bills-foreground",
  },
  health: {
    icon: HeartPulse,
    tileClassName: "bg-category-health text-category-health-foreground",
  },
  others: {
    icon: Tag,
    tileClassName: "bg-category-others text-category-others-foreground",
  },
  uncategorized: {
    icon: CircleHelp,
    // Dashed outline makes AI categorization misses easy to spot.
    tileClassName:
      "border-[1.5px] border-dashed border-border bg-card text-muted-foreground",
  },
};

/** Categories offered as one-tap filter chips; the rest sit in a select. */
export const PRIMARY_FILTER_CATEGORIES: Category[] = [
  "food",
  "transportation",
  "shopping",
];

export function isKnownCategory(value: string): value is Category {
  return Object.hasOwn(CATEGORY_META, value);
}

/**
 * Look for any category string. The API contract limits category to
 * TRANSACTION_CATEGORIES, but categorization must never break the UI: an
 * unexpected value gets the "others" look, and an empty one shows as
 * "uncategorized".
 */
export function getCategoryMeta(
  category: string | null | undefined
): CategoryMeta {
  if (!category) return CATEGORY_META.uncategorized;
  if (isKnownCategory(category)) return CATEGORY_META[category];
  return CATEGORY_META.others;
}

/**
 * Display name for any category string, in the UI language. An unexpected
 * value keeps its raw name; an empty one reads as "uncategorized".
 */
export function getCategoryLabel(
  category: string | null | undefined,
  translate: (key: Category) => string
): string {
  if (!category) return translate("uncategorized");
  return isKnownCategory(category) ? translate(category) : category;
}

/** `getCategoryLabel` bound to the current UI language. */
export function useCategoryLabel() {
  const t = useTranslations("categories");
  return (category: string | null | undefined) =>
    getCategoryLabel(category, (key) => t(key));
}
