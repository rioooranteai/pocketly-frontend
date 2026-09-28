import { ArrowRight, Bookmark, MoreVertical, ShoppingBag } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { daysUntil, formatShortDate } from "@/features/home/utils";
import { formatCurrency } from "@/lib/utils";
import type { HomeWishlist } from "@/types/api";

/**
 * What the user chose not to buy, held until payday. The assistant sends
 * things here when the verdict is Stop, so the promise it makes — "we'll
 * look again when you're paid" — has somewhere visible to live.
 */
export function WishlistCard({ wishlist }: { wishlist: HomeWishlist }) {
  const t = useTranslations("home.wishlist");
  const locale = useLocale();
  const next = wishlist.next;

  return (
    <section className="relative flex min-w-0 flex-col overflow-hidden rounded-[20px] bg-surface-safe px-5 pt-4 pb-4 text-foreground">
      <ShoppingBag
        aria-hidden="true"
        strokeWidth={1.2}
        className="pointer-events-none absolute -right-5 top-8 h-36 w-36 opacity-10"
      />

      <div className="relative flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-btn-dark text-surface-safe"
        >
          <Bookmark size={15} />
        </span>
        <span className="flex-1 text-[13px] font-semibold">
          {t("label", { count: wishlist.total })}
        </span>
        <button
          type="button"
          disabled
          aria-label={t("actions")}
          className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-white/45"
        >
          <MoreVertical size={16} aria-hidden="true" />
        </button>
      </div>

      {next ? (
        <>
          <p className="relative mt-3 flex items-center gap-2.5 text-2xl font-bold tracking-tight">
            {t("from")}
            <ArrowRight aria-hidden="true" size={22} strokeWidth={2.2} />
            <span className="uppercase">
              {t("to", { date: formatShortDate(next.recheck_date, locale) })}
            </span>
          </p>
          <p className="relative mt-0.5 text-[13px] text-foreground/70">
            {t("item", {
              name: next.name,
              amount: formatCurrency(next.amount, locale),
            })}
          </p>

          <div className="relative mt-auto flex justify-between gap-3 rounded-2xl bg-white/70 px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">
                {t("recheckLabel")}
              </p>
              <p className="mt-0.5 text-[15px] font-bold">
                {t("recheckValue")}
              </p>
            </div>
            <div className="min-w-0 text-right">
              <p className="text-xs text-muted-foreground">
                {t("remainingLabel")}
              </p>
              <p className="mt-0.5 text-[15px] font-bold tabular-nums">
                {t("remainingValue", {
                  count: Math.max(0, daysUntil(next.recheck_date)),
                })}
              </p>
            </div>
          </div>
        </>
      ) : (
        <div className="relative mt-3">
          <p className="text-[22px] leading-tight font-bold tracking-tight">
            {t("empty")}
          </p>
          <p className="mt-1 text-[13px] text-foreground/70">
            {t("emptyHint")}
          </p>
        </div>
      )}
    </section>
  );
}
