import { CalendarClock, Clock, ShoppingBag, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { WhyButton } from "@/features/plan/components/why-button";
import {
  daysUntil,
  formatDayDate,
  formatShortDate,
  shareOf,
} from "@/features/plan/utils";
import { cn, formatCurrency } from "@/lib/utils";
import type { FinancialStatus, PlanWishlistItem } from "@/types/api";

/** Panel tint and chip colours per verdict — the word is always shown too. */
const VERDICT_LOOK: Record<FinancialStatus, { panel: string; chip: string }> = {
  safe: {
    panel: "bg-status-safe-tint",
    chip: "bg-status-safe-tint text-status-safe-strong",
  },
  warning: {
    panel: "bg-status-warning-tint",
    chip: "bg-status-warning-tint text-status-warning-strong",
  },
  stop: {
    panel: "bg-status-stop-tint",
    chip: "bg-status-stop-tint text-status-stop-strong",
  },
};

/**
 * One thing put off, as a "listing" card: the product photo on top (or,
 * without one, a panel in the verdict's colour) with when it was put off
 * and when it is checked again, then the name with the verdict chip, three figures and how far
 * the wait until payday has come. Checking, turning it into a goal and
 * removing need the assistant and editing, so they stay disabled.
 */
export function WishlistItemCard({
  item,
  recheckDate,
  free,
  dailyLimit,
  daysToPayday,
}: {
  item: PlanWishlistItem;
  recheckDate: string;
  /** What is left for daily spending this cycle — the trade-off's base. */
  free: number;
  dailyLimit: number;
  daysToPayday: number;
}) {
  const t = useTranslations("plan");
  const locale = useLocale();
  const look = VERDICT_LOOK[item.verdict];

  const daysLeft = Math.max(0, daysUntil(recheckDate));
  const waitDays = Math.max(
    1,
    daysUntil(recheckDate) - daysUntil(item.deferred_on)
  );
  const waited = Math.min(100, shareOf(waitDays - daysLeft, waitDays));
  // Saving this much a day until payday pays for it in cash.
  const perDay = Math.ceil(item.amount / Math.max(1, daysLeft) / 100) * 100;

  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-[20px] bg-card">
      <div
        className={cn(
          "relative flex h-56 flex-col justify-between overflow-hidden p-3",
          look.panel
        )}
      >
        {item.image_url ? (
          // A user's own photo from any host: next/image would need each
          // host allow-listed, so a plain <img> it is.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image_url}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <ShoppingBag
            aria-hidden="true"
            strokeWidth={1.1}
            className="pointer-events-none absolute top-1/2 left-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 text-foreground/10"
          />
        )}
        <div className="relative flex items-start justify-between gap-2">
          <span className="flex items-center gap-1.5 rounded-lg bg-card/90 px-2.5 py-1 text-[11px] font-medium">
            <Clock size={12} aria-hidden="true" />
            {t("wishlist.deferredPill", {
              date: formatDayDate(item.deferred_on, locale),
            })}
          </span>
          <button
            type="button"
            disabled
            title={t("soon")}
            aria-label={t("wishlist.remove", { name: item.name })}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card text-foreground shadow-sm"
          >
            <Trash2 size={15} aria-hidden="true" />
          </button>
        </div>
        <span className="relative flex items-center gap-1.5 self-end rounded-xl bg-card px-3 py-1.5 text-xs font-medium shadow-sm">
          <CalendarClock size={14} aria-hidden="true" />
          {t("wishlist.recheckPill", {
            date: formatShortDate(recheckDate, locale),
          })}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 truncate text-base font-semibold">
            {item.name}
          </h3>
          <span
            className={cn(
              "shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold",
              look.chip
            )}
          >
            {t(`verdict.${item.verdict}`)}
          </span>
        </div>

        <dl className="mt-3 grid grid-cols-3 gap-2">
          <Figure
            label={t("wishlist.price")}
            value={formatCurrency(item.amount, locale)}
          />
          <Figure
            label={t("wishlist.waiting")}
            value={t("days", { count: waitDays - daysLeft })}
          />
          <Figure
            label={t("wishlist.perDay")}
            value={formatCurrency(perDay, locale)}
          />
        </dl>

        <div className="mt-3.5 flex items-baseline justify-between gap-2 text-[13px]">
          <span className="font-medium">
            {t("wishlist.progress", { percent: waited })}
          </span>
          <span className="text-xs text-muted-foreground">
            {t("wishlist.daysLeft", { count: daysLeft })}
          </span>
        </div>
        {/* SVG width attribute, not an inline style (ARCHITECTURE.md). */}
        <svg aria-hidden="true" className="mt-2 h-2 w-full">
          <rect
            width="100%"
            height="8"
            rx="4"
            className="fill-status-safe-tint"
          />
          <rect
            width={`${waited}%`}
            height="8"
            rx="4"
            className="fill-status-safe"
          />
        </svg>

        <WhyButton title={item.name} className="mt-2.5 self-start">
          <p>
            {t("wishlist.why.now", {
              daily: formatCurrency(dailyLimit, locale),
              after: formatCurrency(
                Math.max(
                  0,
                  Math.floor((free - item.amount) / Math.max(1, daysToPayday))
                ),
                locale
              ),
            })}
          </p>
          <p>
            {t("wishlist.why.wait", {
              date: formatShortDate(recheckDate, locale),
              perDay: formatCurrency(perDay, locale),
            })}
          </p>
        </WhyButton>

        <div className="mt-auto flex flex-col gap-1.5 pt-4">
          <Button
            disabled
            title={t("soon")}
            className="h-9 w-full rounded-full text-xs font-semibold"
          >
            {t("wishlist.check")}
          </Button>
          <Button
            disabled
            variant="outline"
            title={t("soon")}
            className="h-9 w-full rounded-full text-xs font-semibold"
          >
            {t("wishlist.toTarget")}
          </Button>
        </div>
      </div>
    </li>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="truncate text-[11px] text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 truncate text-[13px] font-semibold tabular-nums">
        {value}
      </dd>
    </div>
  );
}
