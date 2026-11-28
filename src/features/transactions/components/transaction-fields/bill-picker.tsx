import { useLocale, useTranslations } from "use-intl";

import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { FILLED } from "@/features/transactions/components/transaction-fields/field-styles";
import { formatCurrency } from "@/lib/utils";
import type { Bill } from "@/types/api";

/** The "Untuk tagihan" option for an ordinary purchase. */
const NOT_A_BILL = "none";

/**
 * "Untuk tagihan": this cycle's unpaid bills. Picking one fills the entry
 * from it and, once saved, ticks the bill off in Rencana at the amount
 * logged here.
 */
export function BillPicker({
  id,
  bills,
  billId,
  onPick,
  onClear,
}: {
  id: string;
  bills: Bill[];
  billId: string;
  onPick: (id: string) => void;
  onClear: () => void;
}) {
  const t = useTranslations("transactions.form");
  const locale = useLocale();

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs text-muted-foreground">
        {t("bill")} <span className="font-normal">{t("optional")}</span>
      </Label>
      <Select
        id={id}
        value={billId || NOT_A_BILL}
        onChange={(value) => (value === NOT_A_BILL ? onClear() : onPick(value))}
        triggerClassName={FILLED}
        options={[
          { value: NOT_A_BILL, label: t("notABill") },
          ...bills.map((bill) => ({
            value: bill.id,
            label: `${bill.name} · ${formatCurrency(bill.amount, locale)}`,
          })),
        ]}
      />
      {billId && (
        <p className="text-xs text-muted-foreground">{t("billHint")}</p>
      )}
    </div>
  );
}
