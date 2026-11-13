"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { useDraftField } from "@/stores/drafts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import { Select } from "@/components/ui/select";
import { TRANSACTION_CATEGORIES } from "@/lib/constants";
import { getCategoryMeta, useCategoryLabel } from "@/lib/categories";
import { cn, formatCurrency, toDateInputValue } from "@/lib/utils";
import type { Bill, Category } from "@/types/api";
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
  /**
   * Manual entry: this cycle's unpaid bills, offered as "Untuk tagihan".
   * Picking one fills the entry from it and, once saved, ticks the bill
   * off in Rencana at the amount logged here.
   */
  bills?: Bill[];
}

/** The "Untuk tagihan" option for an ordinary purchase. */
const NOT_A_BILL = "none";

/** Same filled look as the text inputs beside them. */
const FILLED = "border-transparent bg-muted px-3.5";

/** What the user can pick; "uncategorized" is only ever an AI miss. */
const PICKABLE = TRANSACTION_CATEGORIES.filter(
  (category) => category !== "uncategorized"
);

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
  singleItem = false,
  draftKey,
  aiCategory,
  layout = "stacked",
  header,
  bills,
}: TransactionFieldsFormProps) {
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
  const [formError, setFormError] = useState<string | null>(null);
  const fieldId = useId();
  const t = useTranslations();
  const tValidation = useTranslations("validation");
  const categoryLabel = useCategoryLabel();
  const locale = useLocale();

  const subtotal = getSubtotal(items);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const result = createTransactionFieldsSchema(tValidation).safeParse({
      description,
      billId: billId || undefined,
      category,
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

  const columns = layout === "columns";

  /** Picking a bill fills what is still empty from it; it never overwrites. */
  function pickBill(id: string) {
    setBillId(id);
    const bill = bills?.find((b) => b.id === id);
    if (!bill) return;
    if (!description.trim()) setDescription(bill.name);
    setCategory(bill.category);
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

  const billPicker = bills && bills.length > 0 && (
    <div className="space-y-1.5">
      <Label
        htmlFor={`${fieldId}-bill`}
        className="text-xs text-muted-foreground"
      >
        {t("transactions.form.bill")}{" "}
        <span className="font-normal">{t("transactions.form.optional")}</span>
      </Label>
      <Select
        id={`${fieldId}-bill`}
        value={billId || NOT_A_BILL}
        onChange={(id) => (id === NOT_A_BILL ? setBillId("") : pickBill(id))}
        triggerClassName={FILLED}
        options={[
          { value: NOT_A_BILL, label: t("transactions.form.notABill") },
          ...bills.map((bill) => ({
            value: bill.id,
            label: `${bill.name} · ${formatCurrency(bill.amount, locale)}`,
          })),
        ]}
      />
      {billId && (
        <p className="text-xs text-muted-foreground">
          {t("transactions.form.billHint")}
        </p>
      )}
    </div>
  );

  const fieldsBlock = (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {billPicker && <div className="sm:col-span-2">{billPicker}</div>}
      <div className="space-y-1.5 sm:col-span-2">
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
          className="h-11 rounded-[12px] px-3.5"
        />
      </div>
      <div className="space-y-1.5">
        <div className="flex h-4 items-center justify-between gap-2">
          <Label
            htmlFor={`${fieldId}-category`}
            className="text-xs text-muted-foreground"
          >
            {t("transactions.form.category")}
          </Label>
          {aiCategory && category === aiCategory && (
            <span className="inline-flex items-center gap-1 text-[11px] leading-none text-muted-foreground">
              <Sparkles size={12} aria-hidden="true" />
              {t("transactions.review.pickedByAi")}
            </span>
          )}
        </div>
        <Select
          id={`${fieldId}-category`}
          value={category}
          onChange={setCategory}
          placeholder={t("transactions.form.categoryPlaceholder")}
          // Once picked, the field takes that category's colors.
          triggerClassName={
            category
              ? cn(
                  "border-transparent px-3.5 font-semibold",
                  getCategoryMeta(category).tileClassName
                )
              : FILLED
          }
          options={PICKABLE.map((value) => ({
            value,
            label: categoryLabel(value),
            icon: <CategoryIcon category={value} />,
          }))}
        />
      </div>
      <div className="space-y-1.5">
        {/* Same row height as the category label beside it. */}
        <div className="flex h-4 items-center">
          <Label
            htmlFor={`${fieldId}-date`}
            className="text-xs text-muted-foreground"
          >
            {t("transactions.form.date")}
          </Label>
        </div>
        <DatePicker
          id={`${fieldId}-date`}
          value={date}
          onChange={setDate}
          triggerClassName={FILLED}
        />
      </div>
    </div>
  );

  const itemsBlock = (
    <TransactionItemsEditor
      items={items}
      onItemsChange={setItems}
      scrollItems={scrollItems}
      single={singleItem}
    />
  );

  const totalBlock = (
    <TransactionTotalSection
      subtotal={subtotal}
      itemCount={items.length}
      discount={discount}
      onDiscountChange={setDiscount}
    />
  );

  const errorBlock = errorMessage && (
    <p role="alert" className="text-sm text-expense">
      {errorMessage}
    </p>
  );

  const cancelButton = onCancel && (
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
  const submitButton = (
    <Button
      type="submit"
      size="lg"
      className="rounded-full px-6"
      disabled={isSubmitting}
    >
      {isSubmitting ? t("common.saving") : submitLabel}
    </Button>
  );

  if (columns) {
    return (
      <form
        onSubmit={handleSubmit}
        className="grid md:min-h-0 md:flex-1 md:grid-cols-[minmax(0,1fr)_360px] md:grid-rows-[minmax(0,1fr)]"
      >
        <div className="flex min-w-0 flex-col gap-5 p-6 md:min-h-0 md:px-8 md:py-7">
          {header}
          {fieldsBlock}
          {itemsBlock}
        </div>

        <aside className="flex flex-col gap-4 border-t border-border p-6 md:min-h-0 md:overflow-y-auto md:border-t-0 md:border-l md:pt-7 md:scrollbar-none">
          {/* pr: room for the modal's close button above it. */}
          <p className="pr-10 text-[15px] font-semibold">
            {t("transactions.form.summary")}
          </p>
          {totalBlock}
          {errorBlock}
          <div className="mt-auto flex flex-col gap-2 pt-2 [&>button]:w-full">
            {submitButton}
            {cancelButton}
          </div>
        </aside>
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "flex flex-1 flex-col gap-5",
        scrollItems && "md:flex md:min-h-0 md:flex-1 md:flex-col"
      )}
    >
      {fieldsBlock}
      {itemsBlock}
      {totalBlock}
      {errorBlock}

      <div className="mt-auto flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {cancelButton}
        {submitButton}
      </div>
    </form>
  );
}

/** The category's colored tile, small enough for a dropdown row. */
function CategoryIcon({ category }: { category: Category }) {
  const { icon: Icon, tileClassName } = getCategoryMeta(category);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-6 w-6 shrink-0 items-center justify-center rounded-[8px] ring-1 ring-white/60",
        tileClassName
      )}
    >
      <Icon size={13} />
    </span>
  );
}
