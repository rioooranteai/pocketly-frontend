import { useLocale, useTranslations } from "use-intl";

import { STATUS_STYLE } from "@/features/home/status";
import {
  formatDueDate,
  greetingOf,
  isOverAllowance,
  usedPercent,
} from "@/features/home/utils";
import type { Locale } from "@/lib/i18n/config";
import { cn, formatCompactCurrency, formatCurrency } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth";
import type { AllowanceReason, HomeAllowance } from "@/types/api";

/**
 * The verdict for today, and the loudest thing on the screen: the state
 * of the user's money in two lines, why it is that way in one, and the
 * day's spending in a single pill. The amount is only in the pill — a
 * second figure in the headline would invite recalculating the day.
 */
export function AllowanceBanner({ allowance }: { allowance: HomeAllowance }) {
  const t = useTranslations("home");
  const locale = useLocale();
  const name = useAuthStore((s) => s.user?.name)
    ?.trim()
    .split(/\s+/)[0];

  const style = STATUS_STYLE[allowance.status];
  const { daily_limit: limit, spent_today: spent } = allowance;
  const over = isOverAllowance(spent, limit);
  const percent = usedPercent(spent, limit);

  return (
    <section
      className={cn(
        "relative flex min-w-0 flex-col overflow-hidden rounded-[20px] px-6 py-5 text-white sm:px-8",
        style.hero
      )}
    >
      <CloudPattern />

      <div className="relative flex items-center justify-between gap-4">
        {name ? (
          <p className="text-xs font-semibold tracking-[0.14em] text-white/90 uppercase">
            {t(`greeting.${greetingOf()}`, { name })}
          </p>
        ) : (
          <span />
        )}
        <button
          type="button"
          disabled
          className="h-8 shrink-0 rounded-full border border-white/35 bg-white/15 px-3 text-xs font-medium"
        >
          {t("allowance.details")}
        </button>
      </div>

      <h2 className="relative mt-2.5 max-w-[40ch] text-2xl leading-[1.2] font-semibold tracking-tight sm:text-[30px]">
        {t(`allowance.headline.${allowance.level}.line1`)}
        <br />
        {t(`allowance.headline.${allowance.level}.line2`)}
      </h2>

      <p className="relative mt-2 max-w-[52ch] text-sm leading-relaxed text-white/90">
        {reasonText(allowance.reason, t, locale)}
      </p>

      <div className="relative mt-auto flex pt-4">
        <div className="flex h-12 max-w-full min-w-0 items-center gap-3.5 rounded-full bg-btn-dark py-1.5 pr-1.5 pl-5">
          <span className="truncate text-sm font-medium tabular-nums">
            {over
              ? t("allowance.over", {
                  amount: formatCurrency(spent - limit, locale),
                })
              : t("allowance.used", {
                  spent: formatCurrency(spent, locale),
                  limit: formatCurrency(limit, locale),
                })}
          </span>
          <span
            aria-hidden="true"
            className="hidden h-1.5 w-[120px] shrink-0 overflow-hidden rounded-full bg-white/20 sm:block"
          >
            <span
              className={cn("block h-full rounded-full", style.bar)}
              style={{ width: `${percent}%` }}
            />
          </span>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-foreground tabular-nums">
            {t("allowance.usedShare", { percent })}
          </span>
        </div>
      </div>
    </section>
  );
}

/** Why today looks the way it does, phrased from facts, not server prose. */
function reasonText(
  reason: AllowanceReason,
  t: ReturnType<typeof useTranslations<"home">>,
  locale: Locale
): string {
  switch (reason.kind) {
    case "bill_due":
      return t("allowance.reason.billDue", {
        bill: reason.bill_name,
        amount: formatCompactCurrency(reason.amount, locale),
        date: formatDueDate(reason.due_date, locale),
      });
    case "shortfall":
      return t("allowance.reason.shortfall", {
        bill: reason.bill_name,
        amount: formatCompactCurrency(reason.shortfall, locale),
        date: formatDueDate(reason.due_date, locale),
      });
    default:
      return t("allowance.reason.allCovered");
  }
}

/**
 * Clouds, echoing the sign-in artwork. Decoration only: every shape is
 * white at low opacity, so the text keeps its contrast on all three
 * status fills.
 */
function CloudPattern() {
  return (
    <svg
      aria-hidden="true"
      width="100%"
      height="100%"
      viewBox="0 0 736 320"
      preserveAspectRatio="xMaxYMax slice"
      className="pointer-events-none absolute inset-0"
    >
      <g fill="#FFFFFF" opacity="0.07">
        <circle cx="610" cy="200" r="70" />
        <circle cx="690" cy="170" r="62" />
        <circle cx="540" cy="230" r="48" />
        <circle cx="740" cy="215" r="52" />
      </g>
      <g fill="#FFFFFF" opacity="0.14">
        <circle cx="500" cy="330" r="62" />
        <circle cx="580" cy="285" r="78" />
        <circle cx="675" cy="265" r="88" />
        <circle cx="760" cy="300" r="70" />
        <circle cx="430" cy="352" r="48" />
      </g>
      <g fill="#FFFFFF" opacity="0.2">
        <circle cx="330" cy="56" r="14" />
        <circle cx="352" cy="44" r="21" />
        <circle cx="376" cy="54" r="15" />
        <rect x="330" y="54" width="46" height="16" rx="8" />
      </g>
      <g fill="#FFFFFF" opacity="0.12">
        <circle cx="470" cy="50" r="9" />
        <circle cx="484" cy="43" r="12" />
        <circle cx="498" cy="50" r="9" />
        <rect x="470" y="50" width="28" height="9" rx="4.5" />
      </g>
      <g fill="#FFFFFF" opacity="0.06">
        <circle cx="60" cy="340" r="56" />
        <circle cx="140" cy="330" r="44" />
      </g>
    </svg>
  );
}
