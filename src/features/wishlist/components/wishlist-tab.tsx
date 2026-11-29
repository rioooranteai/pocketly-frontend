import { useLocale, useTranslations } from "use-intl";

import { strong } from "@/components/shared/plan/form-parts";
import {
  PlanSection,
  PlanSectionEmpty,
} from "@/components/shared/plan/plan-section";
import { WishDialog } from "@/features/wishlist/components/wish-dialog";
import { WishlistItemCard } from "@/features/wishlist/components/wishlist-item-card";
import { formatShortDate } from "@/lib/dates";
import { formatCurrency } from "@/lib/utils";
import type { PlanResponse } from "@/types/api";

/** Wishlist: what was put off, and when Pocketly looks at it again. */
export function WishlistTab({ id, plan }: { id: string; plan: PlanResponse }) {
  const t = useTranslations("plan.wishlist");
  const locale = useLocale();
  const { items, recheck_date: recheckDate } = plan.wishlist;
  const total = items.reduce((sum, item) => sum + item.amount, 0);
  const empty = items.length === 0;

  return (
    <PlanSection
      id={id}
      title={t("heading")}
      summary={
        empty
          ? undefined
          : t.rich("summary", {
              amount: formatCurrency(total, locale),
              date: formatShortDate(recheckDate, locale),
              b: strong,
            })
      }
      action={empty ? undefined : <WishDialog plan={plan} />}
    >
      {empty ? (
        <PlanSectionEmpty
          title={t("emptyTitle")}
          hint={t("emptyHint")}
          action={<WishDialog plan={plan} />}
        />
      ) : (
        <ul className="mt-4 grid gap-3 @xl/main:grid-cols-2 @4xl/main:grid-cols-3 @6xl/main:grid-cols-4">
          {items.map((item) => (
            <WishlistItemCard
              key={item.id}
              item={item}
              recheckDate={recheckDate}
              free={Math.max(0, plan.allocation.remaining)}
              dailyLimit={plan.allocation.daily_limit}
              daysToPayday={plan.days_to_payday}
            />
          ))}
        </ul>
      )}
    </PlanSection>
  );
}
