import { z } from "zod";

import { getSubtotal } from "@/features/transactions/discount";
import { isKnownCategory } from "@/lib/categories";
import type { Category } from "@/types/api";
import type { ValidationTranslator } from "@/lib/validation";

/** Built per render so its messages follow the UI language. */
export function createTransactionFieldsSchema(t: ValidationTranslator) {
  const requiredItemFields = t("itemFieldsRequired");

  // Inputs hold strings; the numeric rules run on their parsed value.
  const itemSchema = z.object({
    id: z.string(),
    name: z.string().trim().min(1, requiredItemFields),
    quantity: z
      .string()
      .min(1, requiredItemFields)
      .refine(
        (value) => Number.isInteger(Number(value)) && Number(value) >= 0,
        t("itemQuantityInvalid")
      ),
    price: z
      .string()
      .min(1, requiredItemFields)
      .refine(
        (value) => Number.isFinite(Number(value)) && Number(value) >= 0,
        t("itemPriceInvalid")
      ),
  });

  const discountSchema = z.object({
    type: z.enum(["percent", "amount"]),
    value: z
      .string()
      .refine(
        (value) =>
          value === "" ||
          (Number.isFinite(Number(value)) && Number(value) >= 0),
        t("discountNegative")
      ),
  });

  return z
    .object({
      description: z.string().trim().min(1, t("descriptionRequired")),
      billId: z.string().optional(),
      category: z.custom<Category>(
        (value) => typeof value === "string" && isKnownCategory(value),
        t("categoryRequired")
      ),
      date: z.string().min(1, t("dateRequired")),
      items: z.array(itemSchema).min(1, t("itemsRequired")),
      discount: discountSchema,
    })
    .superRefine(({ discount, items }, ctx) => {
      const value = Number(discount.value) || 0;
      if (discount.type === "percent" && value > 100) {
        ctx.addIssue({
          code: "custom",
          path: ["discount"],
          message: t("discountMaxPercent"),
        });
      }
      if (discount.type === "amount" && value > getSubtotal(items)) {
        ctx.addIssue({
          code: "custom",
          path: ["discount"],
          message: t("discountOverSubtotal"),
        });
      }
    });
}
