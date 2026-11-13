"use client";

import { useId } from "react";
import { useLocale, useTranslations } from "use-intl";

import { Label } from "@/components/ui/label";
import { cn, formatCurrency } from "@/lib/utils";
import { getDiscountAmount } from "@/features/transactions/discount";
import type {
  DiscountType,
  DiscountValue,
} from "@/features/transactions/types";

const DISCOUNT_TYPES = [
  { type: "percent", label: "%", nameKey: "discountPercent" },
  { type: "amount", label: "Rp", nameKey: "discountAmount" },
] as const satisfies readonly {
  type: DiscountType;
  label: string;
  nameKey: string;
}[];

/**
 * One-tap percentages: the cuts Indonesian stores run most (weekday and
 * payday promos at 10–30%, "diskon hingga 50%" clearances). Anything in
 * between is a slide or a type away; it tops out at 100%.
 */
const PERCENT_PRESETS = ["10", "15", "20", "25", "30", "50"];

interface TransactionTotalSectionProps {
  subtotal: number;
  /** Item rows, shown in the breakdown. */
  itemCount?: number;
  discount: DiscountValue;
  onDiscountChange: (discount: DiscountValue) => void;
}

/**
 * Receipt-level discount input (% or Rp) plus the subtotal → discount →
 * total breakdown. The discount only lives in the form; on save it's
 * folded into the item prices (see discount.ts).
 */
export function TransactionTotalSection({
  subtotal,
  itemCount = 0,
  discount,
  onDiscountChange,
}: TransactionTotalSectionProps) {
  const inputId = useId();
  const t = useTranslations("transactions.form");
  const locale = useLocale();
  const discountAmount = getDiscountAmount(subtotal, discount);
  const isPercent = discount.type === "percent";

  /** A percentage can't pass 100. */
  function setValue(value: string) {
    onDiscountChange({
      ...discount,
      value: isPercent && Number(value) > 100 ? "100" : value,
    });
  }

  const percent = Math.min(100, Math.max(0, Number(discount.value) || 0));

  /**
   * The whole discount in one card, read top to bottom: what it is and
   * which kind (% or Rp), then one way to set it — for % the figure is
   * shown and set by quick picks or the slider (no typing), for Rp an
   * exact amount is typed.
   */
  const discountCard = (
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
              // Switching type keeps the number; the user retypes if needed.
              onClick={() => onDiscountChange({ ...discount, type })}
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
        // Percent: the slider and quick picks set it, so the figure is
        // shown, not typed — with what it takes off in rupiah.
        <div className="mt-3 flex items-baseline justify-between gap-3">
          <p className="text-2xl font-semibold tracking-tight tabular-nums">
            {percent}%
          </p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {discountAmount > 0
              ? `−${formatCurrency(discountAmount, locale)}`
              : t("none")}
          </p>
        </div>
      ) : (
        // Rupiah: an exact amount off, typed in.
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

      {isPercent && (
        <>
          <div
            role="group"
            aria-label={t("discountPresets")}
            className="mt-3 grid grid-cols-6 gap-1.5"
          >
            {PERCENT_PRESETS.map((preset) => {
              const active = discount.value === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={active}
                  // Tapping the picked one again takes the discount off.
                  onClick={() => setValue(active ? "" : preset)}
                  className={cn(
                    "h-8 rounded-[10px] border text-xs tabular-nums transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "border-foreground bg-foreground font-semibold text-background"
                      : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                  )}
                >
                  {preset}%
                </button>
              );
            })}
          </div>

          <div className="mt-4 px-0.5">
            <input
              id={inputId}
              type="range"
              min={0}
              max={100}
              step={1}
              value={percent}
              onChange={(e) =>
                setValue(e.target.value === "0" ? "" : e.target.value)
              }
              // Filled up to the thumb, faint after it.
              style={{
                background: `linear-gradient(to right, var(--color-foreground) ${percent}%, var(--color-muted) ${percent}%)`,
              }}
              className={cn(
                "block h-1.5 w-full cursor-pointer appearance-none rounded-full focus-visible:outline-none",
                "[&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-card [&::-webkit-slider-thumb]:bg-foreground [&::-webkit-slider-thumb]:shadow-[0_1px_4px_rgba(0,0,0,0.25)]",
                "[&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-card [&::-moz-range-thumb]:bg-foreground",
                "focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-ring"
              )}
            />
            <div className="mt-2 flex justify-between text-[11px] text-muted-foreground tabular-nums">
              <span>0%</span>
              <span>100%</span>
            </div>
          </div>
        </>
      )}
    </div>
  );

  const money = (amount: number) => formatCurrency(amount, locale);
  return (
    <div className="flex flex-col gap-4">
      {discountCard}

      <dl className="divide-y divide-border rounded-2xl border border-border px-4">
        <BreakdownRow
          label={t("itemCount")}
          value={t("itemCountValue", { count: itemCount })}
        />
        <BreakdownRow label={t("subtotal")} value={money(subtotal)} />
        <BreakdownRow
          label={
            isPercent && discountAmount > 0
              ? t("discountWithPercent", { value: discount.value })
              : t("discount")
          }
          value={discountAmount > 0 ? `−${money(discountAmount)}` : t("none")}
          valueClassName={discountAmount > 0 ? "text-income" : undefined}
        />
        {/* The answer closes the table, set apart by weight, not a box. */}
        <div className="flex items-center justify-between gap-3 py-3.5">
          <dt className="text-sm font-semibold">{t("finalTotal")}</dt>
          <dd className="text-xl font-semibold tracking-tight tabular-nums">
            {money(subtotal - discountAmount)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

/** One line of the summary breakdown: label left, figure right. */
function BreakdownRow({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-3 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("font-semibold tabular-nums", valueClassName)}>
        {value}
      </dd>
    </div>
  );
}
