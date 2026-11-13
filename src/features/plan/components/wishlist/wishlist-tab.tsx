import { useLocale, useTranslations } from "use-intl";

import { strong } from "@/features/plan/components/form-parts";
import { SectionHeader } from "@/features/plan/components/section-header";
import { WishDialog } from "@/features/plan/components/wishlist/wish-dialog";
import { WishlistItemCard } from "@/features/plan/components/wishlist/wishlist-item-card";
import { formatShortDate } from "@/features/plan/utils";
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
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-4 rounded-[20px] bg-card p-5"
    >
      <SectionHeader
        id={`${id}-title`}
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
      />
      {empty ? (
        <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl bg-background/70 px-6 py-10 text-center">
          <div>
            <p className="text-[15px] font-semibold">{t("emptyTitle")}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("emptyHint")}
            </p>
          </div>
          <WishDialog plan={plan} />
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
    </section>
  );
}
