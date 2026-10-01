import { useTranslations } from "use-intl";

import { WishlistBanner } from "@/features/plan/components/wishlist/wishlist-banner";
import { WishlistItemCard } from "@/features/plan/components/wishlist/wishlist-item-card";
import type { PlanResponse } from "@/types/api";

/** Wishlist: what was put off, and when Pocketly looks at it again. */
export function WishlistTab({ plan }: { plan: PlanResponse }) {
  const t = useTranslations("plan.wishlist");
  const { items, recheck_date: recheckDate } = plan.wishlist;

  return (
    <div className="flex flex-col gap-4">
      <WishlistBanner
        items={items}
        recheckDate={recheckDate}
        daysToPayday={plan.days_to_payday}
      />
      {items.length === 0 ? (
        <div className="rounded-[20px] bg-card px-6 py-12 text-center">
          <p className="text-[15px] font-semibold">{t("empty")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("emptyHint")}</p>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <WishlistItemCard
              key={item.id}
              item={item}
              recheckDate={recheckDate}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
