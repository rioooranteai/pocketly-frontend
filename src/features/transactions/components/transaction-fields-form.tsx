"use client";

import type { ReactNode } from "react";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { FieldsGrid } from "@/features/transactions/components/transaction-fields/fields-grid";
import { TransactionItemsEditor } from "@/features/transactions/components/transaction-items-editor";
import { TransactionTotalSection } from "@/features/transactions/components/transaction-total-section";
import { useTransactionFields } from "@/features/transactions/hooks/use-transaction-fields";
import type { TransactionFieldsValue } from "@/features/transactions/types";
import { cn } from "@/lib/utils";
import type { Bill } from "@/types/api";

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
  /** Manual entry: one item per transaction — no adding or removing rows. */
  singleItem?: boolean;
  /** Where unsaved input is kept while the modal is closed (new entries). */
  draftKey?: string;
  /** The category AI picked (scan review): marked as such until changed. */
  aiCategory?: string;
  /**
   * "columns" (scan review, md up): the fields and items on the left, a
   * summary panel on the right with the discount, the money breakdown
   * and the buttons at its bottom. "stacked": all in one column.
   */
  layout?: "stacked" | "columns";
  /** Title block above the fields (columns layout). */
  header?: ReactNode;
  /** Manual entry: this cycle's unpaid bills, offered as "Untuk tagihan". */
  bills?: Bill[];
}

/**
 * Description, date, category and items, shared by manual entry (empty),
 * the scan review (pre-filled by AI) and the detail sheet's edit mode.
 * The state lives in useTransactionFields; this only lays it out. The
 * parent owns submission and API calls.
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
  singleItem = false,
  draftKey,
  aiCategory,
  layout = "stacked",
  header,
  bills,
}: TransactionFieldsFormProps) {
  const t = useTranslations();
  const form = useTransactionFields({
    initialValues,
    draftKey,
    bills,
    onSubmit,
  });
  const errorMessage = form.error ?? externalError ?? null;

  const fields = (
    <FieldsGrid fields={form.fields} bills={bills} aiCategory={aiCategory} />
  );
  const items = (
    <TransactionItemsEditor
      items={form.items}
      onItemsChange={form.setItems}
      scrollItems={scrollItems}
      single={singleItem}
    />
  );
  const total = (
    <TransactionTotalSection
      subtotal={form.subtotal}
      itemCount={form.items.length}
      discount={form.discount}
      onDiscountChange={form.setDiscount}
    />
  );
  const error = errorMessage && (
    <p role="alert" className="text-sm text-expense">
      {errorMessage}
    </p>
  );
  const cancel = onCancel && (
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
  );
  const submit = (
    <Button
      type="submit"
      size="lg"
      className="rounded-full px-6"
      disabled={isSubmitting}
    >
      {isSubmitting ? t("common.saving") : submitLabel}
    </Button>
  );

  if (layout === "columns") {
    return (
      <form
        onSubmit={form.handleSubmit}
        className="grid md:min-h-0 md:flex-1 md:grid-cols-[minmax(0,1fr)_360px] md:grid-rows-[minmax(0,1fr)]"
      >
        <div className="flex min-w-0 flex-col gap-5 p-6 md:min-h-0 md:px-8 md:py-7">
          {header}
          {fields}
          {items}
        </div>

        <aside className="flex flex-col gap-4 border-t border-border p-6 md:min-h-0 md:overflow-y-auto md:border-t-0 md:border-l md:pt-7 md:scrollbar-none">
          {/* pr: room for the modal's close button above it. */}
          <p className="pr-10 text-[15px] font-semibold">
            {t("transactions.form.summary")}
          </p>
          {total}
          {error}
          <div className="mt-auto flex flex-col gap-2 pt-2 [&>button]:w-full">
            {submit}
            {cancel}
          </div>
        </aside>
      </form>
    );
  }

  return (
    <form
      onSubmit={form.handleSubmit}
      className={cn(
        "flex flex-1 flex-col gap-5",
        scrollItems && "md:flex md:min-h-0 md:flex-1 md:flex-col"
      )}
    >
      {fields}
      {items}
      {total}
      {error}

      <div className="mt-auto flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {cancel}
        {submit}
      </div>
    </form>
  );
}
