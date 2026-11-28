import Link from "next/link";
import { ArrowRight, Bookmark } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import {
  PassCard,
  PassCardEmpty,
} from "@/features/home/components/passes/pass-card";
import { WishlistIllustration } from "@/features/home/components/passes/wishlist-illustration";
import { ALLOCATION_SECTIONS, ROUTES } from "@/lib/constants";
import { daysUntil, formatShortDate } from "@/lib/dates";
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
    <PassCard
      surface="safe"
      icon={Bookmark}
      // Between the header row and the "Dicek lagi" box.
      illustration={
        <WishlistIllustration className="-right-2 top-[54px] bottom-[80px]" />
      }
      label={t("label", { count: wishlist.total })}
      action={
        <Link
          href={`${ROUTES.PLAN}#${ALLOCATION_SECTIONS.wishlist}`}
          className="shrink-0 rounded-full bg-white/45 px-3 py-1.5 text-xs font-semibold hover:bg-white/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {t("viewAll")}
        </Link>
      }
    >
      {next ? (
        <>
          {/* Upper case is styling, so the catalog keeps normal case and
              screen readers don't spell the words out letter by letter. */}
          <p className="relative mt-3 flex items-center gap-2.5 text-2xl font-bold tracking-tight uppercase">
            {t("from")}
            <ArrowRight aria-hidden="true" size={22} strokeWidth={2.2} />
            {formatShortDate(next.recheck_date, locale)}
          </p>
          <p className="relative mt-0.5 text-[13px] text-foreground/70">
            {t("item", {
              name: next.name,
              amount: formatCurrency(next.amount, locale),
            })}
          </p>

          <div className="relative mt-auto grid grid-cols-2 rounded-2xl bg-white/70 px-3.5 py-2.5">
            <div className="min-w-0 pr-3">
              <p className="text-xs text-muted-foreground">
                {t("recheckLabel")}
              </p>
              <p className="mt-0.5 text-[15px] font-bold">
                {t("recheckValue")}
              </p>
            </div>
            <div className="min-w-0 border-l border-dashed border-foreground/25 pl-3 text-right">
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
        <PassCardEmpty title={t("empty")} hint={t("emptyHint")} />
      )}
    </PassCard>
  );
}
