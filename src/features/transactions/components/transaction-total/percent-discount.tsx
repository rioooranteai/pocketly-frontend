import { useLocale, useTranslations } from "use-intl";

import { cn, formatCurrency } from "@/lib/utils";

/**
 * One-tap percentages: the cuts Indonesian stores run most (weekday and
 * payday promos at 10–30%, "diskon hingga 50%" clearances). Anything in
 * between is a slide or a type away; it tops out at 100%.
 */
const PERCENT_PRESETS = ["10", "15", "20", "25", "30", "50"];

/**
 * A percentage discount: the figure is shown, not typed, and set by the
 * quick picks or the slider — with what it takes off in rupiah.
 */
export function PercentDiscount({
  inputId,
  value,
  amountOff,
  onChange,
}: {
  inputId: string;
  /** The raw value, "" when there is none. */
  value: string;
  amountOff: number;
  onChange: (value: string) => void;
}) {
  const t = useTranslations("transactions.form");
  const locale = useLocale();
  const percent = Math.min(100, Math.max(0, Number(value) || 0));

  return (
    <>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <p className="text-2xl font-semibold tracking-tight tabular-nums">
          {percent}%
        </p>
        <p className="text-xs text-muted-foreground tabular-nums">
          {amountOff > 0 ? `−${formatCurrency(amountOff, locale)}` : t("none")}
        </p>
      </div>

      <div
        role="group"
        aria-label={t("discountPresets")}
        className="mt-3 grid grid-cols-6 gap-1.5"
      >
        {PERCENT_PRESETS.map((preset) => {
          const active = value === preset;
          return (
            <button
              key={preset}
              type="button"
              aria-pressed={active}
              // Tapping the picked one again takes the discount off.
              onClick={() => onChange(active ? "" : preset)}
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
            onChange(e.target.value === "0" ? "" : e.target.value)
          }
          // Filled up to the thumb, faint after it: the one value Tailwind
          // can't express, since it moves with the slider.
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
  );
}
