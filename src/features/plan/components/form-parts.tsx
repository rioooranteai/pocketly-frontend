"use client";

import { Plus } from "lucide-react";
import { forwardRef } from "react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { cn, formatCurrency } from "@/lib/utils";

/** Pieces shared by the savings, deposit and wishlist forms. */

export const FIELD =
  "mt-1.5 h-11 w-full rounded-[12px] border border-border bg-background/70 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const LABEL = "text-xs font-medium text-muted-foreground";

/** "+ Tambah …" beside a section title — same look as "Tambah pemasukan". */
export const AddButton = forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof Button> & { label: string }
>(function AddButton({ label, className, ...props }, ref) {
  return (
    <Button
      ref={ref}
      className={cn(
        "h-11 shrink-0 gap-2 rounded-full px-4 font-semibold sm:h-10",
        className
      )}
      {...props}
    >
      <Plus size={16} aria-hidden="true" />
      {label}
    </Button>
  );
});

/** A rupiah amount: digits only, with the formatted figure under it. */
export function MoneyField({
  id,
  label,
  hint,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const locale = useLocale();
  const amount = Number(value);
  return (
    <div>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <input
        id={id}
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
        placeholder="0"
        className={cn(FIELD, "tabular-nums")}
      />
      {amount > 0 && (
        <p className="mt-1 text-xs text-muted-foreground tabular-nums">
          {formatCurrency(amount, locale)}
        </p>
      )}
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Pill switch for two or three choices (the income form's look). */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; disabled?: boolean }[];
  onChange: (value: T) => void;
}) {
  return (
    <div>
      <p className={LABEL}>{label}</p>
      <div
        role="group"
        aria-label={label}
        className={cn(
          "mt-1.5 grid gap-1 rounded-full bg-background p-1",
          options.length === 3 ? "grid-cols-3" : "grid-cols-2"
        )}
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            disabled={option.disabled}
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-9 truncate rounded-full px-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
              value === option.value
                ? "bg-card text-foreground shadow-sm"
                : "text-foreground/70 hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * What the entry does to the money, worked out while the user types —
 * so nobody has to do the sum themselves.
 */
export function ImpactNote({
  tight = false,
  children,
}: {
  /** True when it would use up the daily limit. */
  tight?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col gap-1 rounded-2xl px-3.5 py-3 text-[13px] leading-relaxed",
        tight
          ? "bg-status-stop-tint text-status-stop-strong"
          : "bg-primary/10 text-foreground"
      )}
    >
      {children}
    </div>
  );
}

/** Bold figure inside a rich message. */
export function strong(chunks: React.ReactNode) {
  return <strong className="font-semibold">{chunks}</strong>;
}

/** Error line plus Batal / Simpan. */
export function FormFooter({
  canSubmit,
  isPending,
  isError,
  onCancel,
}: {
  canSubmit: boolean;
  isPending: boolean;
  isError: boolean;
  onCancel: () => void;
}) {
  const t = useTranslations("plan.formActions");
  return (
    <>
      {isError && (
        <p role="alert" className="text-sm text-status-stop-strong">
          {t("failed")}
        </p>
      )}
      {/* Pinned to the bottom of the modal, however short the form. */}
      <div className="mt-auto flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          className="h-10 rounded-full px-4"
          onClick={onCancel}
        >
          {t("cancel")}
        </Button>
        <Button
          type="submit"
          disabled={!canSubmit || isPending}
          className="h-10 rounded-full px-5 font-semibold"
        >
          {isPending ? t("saving") : t("save")}
        </Button>
      </div>
    </>
  );
}
