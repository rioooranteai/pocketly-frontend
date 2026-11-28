import { useId } from "react";
import { useTranslations } from "use-intl";

import { Label } from "@/components/ui/label";
import { PercentDiscount } from "@/features/transactions/components/transaction-total/percent-discount";
import type {
  DiscountType,
  DiscountValue,
} from "@/features/transactions/types";
import { cn } from "@/lib/utils";

const DISCOUNT_TYPES = [
  { type: "percent", label: "%", nameKey: "discountPercent" },
  { type: "amount", label: "Rp", nameKey: "discountAmount" },
] as const satisfies readonly {
  type: DiscountType;
  label: string;
  nameKey: string;
}[];

/**
 * The whole discount in one card, read top to bottom: what it is and
 * which kind (% or Rp), then one way to set it — a percentage by quick
 * picks or the slider, a rupiah amount typed exactly.
 */
export function DiscountCard({
  discount,
  amountOff,
  onChange,
}: {
  discount: DiscountValue;
  amountOff: number;
  onChange: (discount: DiscountValue) => void;
}) {
  const t = useTranslations("transactions.form");
  const inputId = useId();
  const isPercent = discount.type === "percent";

  /** A percentage can't pass 100. */
  function setValue(value: string) {
    onChange({
      ...discount,
      value: isPercent && Number(value) > 100 ? "100" : value,
    });
  }

  return (
    <div className="rounded-2xl border border-border p-3.5">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={inputId} className="text-xs text-muted-foreground">
          {t("discount")} <span className="font-normal">{t("optional")}</span>
        </Label>
        <div
          role="group"
          aria-label={t("discountType")}
          className="flex shrink-0 rounded-full bg-muted p-0.5"
        >
          {DISCOUNT_TYPES.map(({ type, label, nameKey }) => (
            <button
              key={type}
              type="button"
              aria-label={t(nameKey)}
              aria-pressed={discount.type === type}
              // Switching type keeps the number when it still makes sense;
              // a rupiah amount over 100 is no percentage, so it is cleared.
              onClick={() =>
                onChange({
                  type,
                  value:
                    type === "percent" && Number(discount.value) > 100
                      ? ""
                      : discount.value,
                })
              }
              className={cn(
                "h-7 min-w-9 rounded-full px-2.5 text-xs font-semibold transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                discount.type === type
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {isPercent ? (
        <PercentDiscount
          inputId={inputId}
          value={discount.value}
          amountOff={amountOff}
          onChange={setValue}
        />
      ) : (
        <div className="mt-3 flex h-11 items-center gap-1.5 rounded-[12px] bg-muted px-3.5 focus-within:ring-2 focus-within:ring-ring">
          <span className="text-sm text-muted-foreground">Rp</span>
          <input
            id={inputId}
            type="number"
            min={0}
            step="any"
            inputMode="decimal"
            placeholder="0"
            value={discount.value}
            onChange={(e) => setValue(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-base font-semibold tabular-nums outline-none placeholder:font-normal placeholder:text-muted-foreground [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
        </div>
      )}
    </div>
  );
}
