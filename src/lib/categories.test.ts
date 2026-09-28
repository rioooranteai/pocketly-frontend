import { describe, expect, it } from "vitest";

import {
  CATEGORY_META,
  getCategoryLabel,
  getCategoryMeta,
} from "@/lib/categories";
import { TRANSACTION_CATEGORIES } from "@/lib/constants";
import { getTranslator } from "@/lib/i18n/translator";

const inIndonesian = (key: (typeof TRANSACTION_CATEGORIES)[number]) =>
  getTranslator("id")(`categories.${key}`);
const inEnglish = (key: (typeof TRANSACTION_CATEGORIES)[number]) =>
  getTranslator("en")(`categories.${key}`);

describe("getCategoryMeta", () => {
  it("has a look for every known category", () => {
    for (const category of TRANSACTION_CATEGORIES) {
      expect(CATEGORY_META[category].icon).toBeTruthy();
    }
  });

  it("falls back to uncategorized for empty values", () => {
    expect(getCategoryMeta("")).toBe(CATEGORY_META.uncategorized);
    expect(getCategoryMeta(undefined)).toBe(CATEGORY_META.uncategorized);
  });

  it("gives an unexpected category the 'others' look", () => {
    expect(getCategoryMeta("groceries")).toBe(CATEGORY_META.others);
  });
});

describe("getCategoryLabel", () => {
  it("names every known category in both languages", () => {
    for (const category of TRANSACTION_CATEGORIES) {
      expect(getCategoryLabel(category, inIndonesian)).toBeTruthy();
      expect(getCategoryLabel(category, inEnglish)).toBeTruthy();
    }
    expect(getCategoryLabel("food", inIndonesian)).toBe("Makanan");
    expect(getCategoryLabel("food", inEnglish)).toBe("Food");
  });

  it("reads an empty value as uncategorized", () => {
    expect(getCategoryLabel("", inEnglish)).toBe("Uncategorized");
  });

  it("keeps an unexpected category's raw name", () => {
    expect(getCategoryLabel("groceries", inEnglish)).toBe("groceries");
  });
});
