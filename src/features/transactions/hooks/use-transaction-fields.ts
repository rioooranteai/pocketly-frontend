import { useState, type FormEvent } from "react";
import { useTranslations } from "use-intl";

import { getSubtotal, NO_DISCOUNT } from "@/features/transactions/discount";
import { createTransactionFieldsSchema } from "@/features/transactions/schemas";
import type {
  DiscountValue,
  ItemRow,
  TransactionFieldsValue,
} from "@/features/transactions/types";
import { createItemRow } from "@/features/transactions/utils";
import { toDateInputValue } from "@/lib/utils";
import { useDraftField } from "@/stores/drafts";
import type { Bill, Category } from "@/types/api";

/**
 * The transaction form's state: every field (kept as a draft under
 * `draftKey` while the modal is closed), picking a bill, and validating
 * on submit. One error at a time, in field order — the form has a single
 * error slot.
 */
export function useTransactionFields({
  initialValues,
  draftKey,
  bills,
  onSubmit,
}: {
  initialValues?: TransactionFieldsValue;
  draftKey?: string;
  bills?: Bill[];
  onSubmit: (value: TransactionFieldsValue) => void;
}) {
  const tValidation = useTranslations("validation");
  const [description, setDescription] = useDraftField(
    draftKey,
    "description",
    initialValues?.description ?? ""
  );
  const [billId, setBillId] = useDraftField(
    draftKey,
    "billId",
    initialValues?.billId ?? ""
  );
  const [category, setCategory] = useDraftField<Category | "">(
    draftKey,
    "category",
    initialValues?.category ?? ""
  );
  const [date, setDate] = useDraftField(
    draftKey,
    "date",
    initialValues?.date ?? toDateInputValue()
  );
  const [items, setItems] = useDraftField<ItemRow[]>(
    draftKey,
    "items",
    initialValues?.items && initialValues.items.length > 0
      ? initialValues.items
      : [createItemRow()]
  );
  const [discount, setDiscount] = useDraftField<DiscountValue>(
    draftKey,
    "discount",
    initialValues?.discount ?? NO_DISCOUNT
  );
  const [error, setError] = useState<string | null>(null);

  /** Picking a bill fills what is still empty from it; it never overwrites. */
  function pickBill(id: string) {
    setBillId(id);
    const bill = bills?.find((b) => b.id === id);
    if (!bill) return;
    if (!description.trim()) setDescription(bill.name);
    if (!category) setCategory(bill.category);
    setItems((rows) => {
      const [first, ...rest] = rows;
      if (!first || first.name.trim() || first.price.trim()) return rows;
      return [
        {
          ...first,
          name: bill.name,
          quantity: "1",
          price: String(bill.amount),
        },
        ...rest,
      ];
    });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const result = createTransactionFieldsSchema(tValidation).safeParse({
      description,
      billId: billId || undefined,
      category,
      date,
      items,
      discount,
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? tValidation("invalidData"));
      return;
    }
    onSubmit(result.data);
  }

  return {
    fields: {
      description,
      setDescription,
      billId,
      clearBill: () => setBillId(""),
      pickBill,
      category,
      setCategory,
      date,
      setDate,
    },
    items,
    setItems,
    discount,
    setDiscount,
    subtotal: getSubtotal(items),
    error,
    handleSubmit,
  };
}

export type TransactionFieldsState = ReturnType<
  typeof useTransactionFields
>["fields"];
