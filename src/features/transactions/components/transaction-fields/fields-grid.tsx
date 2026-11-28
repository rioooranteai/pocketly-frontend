import { useId } from "react";
import { useTranslations } from "use-intl";

import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BillPicker } from "@/features/transactions/components/transaction-fields/bill-picker";
import { CategoryField } from "@/features/transactions/components/transaction-fields/category-field";
import {
  FIELD_LABEL,
  FILLED,
} from "@/features/transactions/components/transaction-fields/field-styles";
import type { TransactionFieldsState } from "@/features/transactions/hooks/use-transaction-fields";
import type { Bill } from "@/types/api";

/** The bill (when there are any), description, category and date. */
export function FieldsGrid({
  fields,
  bills,
  aiCategory,
}: {
  fields: TransactionFieldsState;
  bills?: Bill[];
  aiCategory?: string;
}) {
  const t = useTranslations("transactions.form");
  const id = useId();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {bills && bills.length > 0 && (
        <div className="sm:col-span-2">
          <BillPicker
            id={`${id}-bill`}
            bills={bills}
            billId={fields.billId}
            onPick={fields.pickBill}
            onClear={fields.clearBill}
          />
        </div>
      )}
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${id}-description`} className={FIELD_LABEL}>
          {t("description")}
        </Label>
        <Input
          id={`${id}-description`}
          placeholder={t("descriptionPlaceholder")}
          value={fields.description}
          onChange={(e) => fields.setDescription(e.target.value)}
          className="h-11 rounded-[12px] px-3.5"
        />
      </div>
      <CategoryField
        id={`${id}-category`}
        value={fields.category}
        onChange={fields.setCategory}
        aiCategory={aiCategory}
      />
      <div className="space-y-1.5">
        {/* Same row height as the category label beside it. */}
        <div className="flex h-4 items-center">
          <Label htmlFor={`${id}-date`} className={FIELD_LABEL}>
            {t("date")}
          </Label>
        </div>
        <DatePicker
          id={`${id}-date`}
          value={fields.date}
          onChange={fields.setDate}
          triggerClassName={FILLED}
        />
      </div>
    </div>
  );
}
