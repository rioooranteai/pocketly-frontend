import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { formatShortDate } from "@/features/plan/utils";
import { formatCurrency } from "@/lib/utils";
import type { PlanWishlistItem } from "@/types/api";

/**
 * The wishlist's promise in one line — "today → payday" — in the same
 * mint "pass" look as Beranda's wishlist card, plus the total on hold.
 */
export function WishlistBanner({
  items,
  recheckDate,
  daysToPayday,
}: {
  items: PlanWishlistItem[];
  recheckDate: string;
  daysToPayday: number;
}) {
  const t = useTranslations("plan");
  const locale = useLocale();
  const total = items.reduce((sum, item) => sum + item.amount, 0);

  return (
    <section className="flex flex-col gap-4 rounded-[20px] bg-surface-safe px-6 py-5 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold">{t("wishlist.eyebrow")}</p>
        <p className="mt-1.5 flex items-center gap-2.5 text-[26px] font-bold tracking-tight uppercase">
          {t("wishlist.from")}
          <ArrowRight size={22} strokeWidth={2.2} aria-hidden="true" />
          {formatShortDate(recheckDate, locale)}
        </p>
        <p className="mt-1 text-[13px] text-foreground/70">
          {t("wishlist.intro")}
        </p>
      </div>
      <dl className="flex shrink-0 gap-6 rounded-2xl bg-white/70 px-4 py-3">
        <div>
          <dt className="text-xs text-muted-foreground">
            {t("wishlist.total")}
          </dt>
          <dd className="mt-0.5 text-lg font-bold tabular-nums">
            {formatCurrency(total, locale)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">
            {t("wishlist.left")}
          </dt>
          <dd className="mt-0.5 text-lg font-bold">
            {t("days", { count: daysToPayday })}
          </dd>
        </div>
      </dl>
    </section>
  );
}
