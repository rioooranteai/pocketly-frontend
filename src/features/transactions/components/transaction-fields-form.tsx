"use client";

import { useId, useState, type FormEvent } from "react";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn, toDateInputValue } from "@/lib/utils";
import type {
  DiscountValue,
  ItemRow,
  TransactionFieldsValue,
} from "@/features/transactions/types";
import { getSubtotal, NO_DISCOUNT } from "@/features/transactions/discount";
import { TransactionTotalSection } from "@/features/transactions/components/transaction-total-section";
import { TransactionItemsEditor } from "@/features/transactions/components/transaction-items-editor";
import { createTransactionFieldsSchema } from "@/features/transactions/schemas";
import { createItemRow } from "@/features/transactions/utils";

interface TransactionFieldsFormProps {
  initialValues?: TransactionFieldsValue;
  onSubmit: (value: TransactionFieldsValue) => void;
  isSubmitting?: boolean;
  submitLabel: string;
  errorMessage?: string | null;
  /** Adds a secondary outline button next to submit (e.g. "Cancel"). */
  onCancel?: () => void;
  cancelLabel?: string;
  /**
   * From md up: fill the parent's height and scroll only the item list,
   * keeping the fields, total and buttons in view (scan review).
   */
  scrollItems?: boolean;
}

/**
 * Shared description + date + dynamic items editor. Used both for
 * manual entry (empty initialValues) and for reviewing/editing an
 * AI-scanned result (pre-filled initialValues) before final save —
 * the parent (ManualEntryStep / ScanReviewStep / the detail sheet's
 * edit mode) owns submission and API calls.
 */
export function TransactionFieldsForm({
  initialValues,
  onSubmit,
  isSubmitting = false,
  submitLabel,
  errorMessage: externalError,
  onCancel,
  cancelLabel,
  scrollItems = false,
}: TransactionFieldsFormProps) {
  const [description, setDescription] = useState(
    initialValues?.description ?? ""
  );
  const [date, setDate] = useState(initialValues?.date ?? toDateInputValue());
  const [items, setItems] = useState<ItemRow[]>(
    initialValues?.items && initialValues.items.length > 0
      ? initialValues.items
      : [createItemRow()]
  );
  const [discount, setDiscount] = useState<DiscountValue>(
    initialValues?.discount ?? NO_DISCOUNT
  );
  const [formError, setFormError] = useState<string | null>(null);
  const fieldId = useId();
  const t = useTranslations();
  const tValidation = useTranslations("validation");

  const subtotal = getSubtotal(items);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const result = createTransactionFieldsSchema(tValidation).safeParse({
      description,
      date,
      items,
      discount,
    });
    if (!result.success) {
      // One message at a time, in field order — the form has a single error slot.
      setFormError(
        result.error.issues[0]?.message ?? tValidation("invalidData")
      );
      return;
    }

    onSubmit(result.data);
  }

  const errorMessage = formError ?? externalError ?? null;

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "space-y-5",
        scrollItems && "md:flex md:min-h-0 md:flex-1 md:flex-col"
      )}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label
            htmlFor={`${fieldId}-description`}
            className="text-xs text-muted-foreground"
          >
            {t("transactions.form.description")}
          </Label>
          <Input
            id={`${fieldId}-description`}
            placeholder={t("transactions.form.descriptionPlaceholder")}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label
            htmlFor={`${fieldId}-date`}
            className="text-xs text-muted-foreground"
          >
            {t("transactions.form.date")}
          </Label>
          <Input
            id={`${fieldId}-date`}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      <TransactionItemsEditor
        items={items}
        onItemsChange={setItems}
        scrollItems={scrollItems}
      />

      <TransactionTotalSection
        subtotal={subtotal}
        discount={discount}
        onDiscountChange={setDiscount}
      />

      {errorMessage && (
        <p role="alert" className="text-sm text-expense">
          {errorMessage}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="rounded-full px-5"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            {cancelLabel ?? t("common.cancel")}
          </Button>
        )}
        <Button
          type="submit"
          size="lg"
          className={cn("rounded-full px-6", !onCancel && "w-full")}
          disabled={isSubmitting}
        >
          {isSubmitting ? t("common.saving") : submitLabel}
        </Button>
      </div>
    </form>
  );
}
