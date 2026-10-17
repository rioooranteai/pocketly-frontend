import { Clock, ShoppingBag } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { WhyButton } from "@/features/plan/components/why-button";
import {
  daysUntil,
  formatDayDate,
  formatShortDate,
} from "@/features/plan/utils";
import { cn, formatCurrency } from "@/lib/utils";
import type { FinancialStatus, PlanWishlistItem } from "@/types/api";

/** Panel tint and chip colours per verdict — the words are always shown too. */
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
 * One thing put off: the product photo on top (a short tinted panel when
 * there is none), then the name, whether it is safe to buy, the price,
 * and when Pocketly checks it again. The trade-off sits behind "Kenapa?".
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
  // Saving this much a day until payday pays for it in cash.
  const perDay = Math.ceil(item.amount / Math.max(1, daysLeft) / 100) * 100;

  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-background/70">
      <div
        className={cn(
          "relative flex flex-col justify-start overflow-hidden p-3",
          item.image_url ? "h-48" : "h-24",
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
            className="pointer-events-none absolute right-3 bottom-[-10px] h-20 w-20 text-foreground/10"
          />
        )}
        <span className="relative flex items-center gap-1.5 self-start rounded-lg bg-card/90 px-2.5 py-1 text-[11px] font-medium">
          <Clock size={12} aria-hidden="true" />
          {t("wishlist.deferredPill", {
            date: formatDayDate(item.deferred_on, locale),
          })}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="truncate text-base font-semibold">{item.name}</h3>
        <span
          className={cn(
            "mt-1.5 self-start rounded-lg px-2.5 py-1 text-xs font-semibold",
            look.chip
          )}
        >
          {t(`wishlist.verdict.${item.verdict}`)}
        </span>
        <p className="mt-3 text-[22px] leading-tight font-medium tracking-tight tabular-nums">
          {formatCurrency(item.amount, locale)}
        </p>
        <p className="mt-1 text-[13px] text-muted-foreground">
          {t("wishlist.recheckLine", {
            date: formatShortDate(recheckDate, locale),
            count: daysLeft,
          })}
        </p>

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
      </div>
    </li>
  );
}
