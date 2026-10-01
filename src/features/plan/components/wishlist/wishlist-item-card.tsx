import { Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { formatDayDate, formatShortDate } from "@/features/plan/utils";
import { cn, formatCurrency } from "@/lib/utils";
import type { FinancialStatus, PlanWishlistItem } from "@/types/api";

const VERDICT_TONE: Record<FinancialStatus, string> = {
  safe: "text-status-safe-strong",
  warning: "text-status-warning-strong",
  stop: "text-status-stop-strong",
};

/**
 * One thing put off: its price, when and why (the assistant's verdict),
 * and what can happen to it. Checking and turning it into a goal need
 * the assistant and editing, so those stay disabled for now.
 */
export function WishlistItemCard({
  item,
  recheckDate,
}: {
  item: PlanWishlistItem;
  recheckDate: string;
}) {
  const t = useTranslations("plan");
  const locale = useLocale();

  return (
    <li className="flex min-w-0 flex-col rounded-[20px] bg-card p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-[17px] font-semibold">{item.name}</h3>
          <p className="mt-1 text-xl font-bold tabular-nums">
            {formatCurrency(item.amount, locale)}
          </p>
        </div>
        <button
          type="button"
          disabled
          aria-label={t("wishlist.remove", { name: item.name })}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground"
        >
          <Trash2 size={15} aria-hidden="true" />
        </button>
      </div>

      <dl className="mt-3.5 flex flex-col gap-2 rounded-2xl bg-background/70 px-3.5 py-3 text-[13px]">
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">{t("wishlist.deferred")}</dt>
          <dd className="font-semibold">
            {formatDayDate(item.deferred_on, locale)}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">{t("wishlist.verdict")}</dt>
          <dd className={cn("font-bold", VERDICT_TONE[item.verdict])}>
            {t(`verdict.${item.verdict}`)}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">{t("wishlist.recheck")}</dt>
          <dd className="font-semibold">
            {t("wishlist.recheckValue", {
              date: formatShortDate(recheckDate, locale),
            })}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex gap-2">
        <Button
          disabled
          title={t("soon")}
          className="h-10 flex-1 rounded-full font-semibold"
        >
          {t("wishlist.check")}
        </Button>
        <Button
          disabled
          variant="outline"
          title={t("soon")}
          className="h-10 flex-1 rounded-full font-semibold"
        >
          {t("wishlist.toTarget")}
        </Button>
      </div>
    </li>
  );
}
