import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import {
  PassCard,
  PassCardEmpty,
} from "@/features/home/components/passes/pass-card";
import { PatternIllustration } from "@/features/home/components/passes/pattern-illustration";
import { ROUTES } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import type { HomePattern } from "@/types/api";

/**
 * A habit caught early, while it is still cheap to change: what went up,
 * by how much, and what it costs until payday — in the daily limit the
 * user sees every day. "Lihat transaksinya" lists those purchases.
 */
export function PatternCard({
  pattern,
  dailyLimit,
}: {
  pattern: HomePattern | null;
  /** Today's daily limit, to show what the habit does to it. */
  dailyLimit: number;
}) {
  const t = useTranslations("home.pattern");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);

  return (
    <PassCard
      surface="warning"
      icon={TrendingUp}
      // Between the header row and the "Kalau lanjut" row.
      illustration={
        <PatternIllustration className="-right-2 top-[54px] bottom-[68px]" />
      }
      label={t("label")}
      action={
        pattern ? (
          <Link
            href={`${ROUTES.TRANSACTIONS.LIST}?q=${encodeURIComponent(pattern.query)}`}
            className="shrink-0 rounded-full bg-white/45 px-3 py-1.5 text-xs font-semibold hover:bg-white/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {t("seeTransactions")}
          </Link>
        ) : null
      }
    >
      {pattern ? (
        <>
          <p className="relative mt-3.5 text-[26px] leading-tight font-bold tracking-tight">
            {t("title", {
              item: pattern.item,
              percent: pattern.increase_percent,
            })}
          </p>
          <p className="relative mt-1 text-[13px] text-foreground/70">
            {t("comparison", {
              current: money(pattern.current_amount),
              usual: money(pattern.usual_amount),
            })}
          </p>

          {/* Same boxed footer as the wishlist card, split in two by a
              dashed rule: what it costs, and what it does to the limit. */}
          <div className="relative mt-auto grid grid-cols-2 rounded-2xl bg-white/70 px-3.5 py-2.5">
            <div className="min-w-0 pr-3">
              <p className="truncate text-xs text-muted-foreground">
                {t("ifContinues")}
              </p>
              <p className="mt-0.5 truncate text-[15px] font-bold tabular-nums">
                {t("extra", { amount: money(pattern.extra_until_payday) })}
              </p>
            </div>
            <div className="min-w-0 border-l border-dashed border-foreground/25 pl-3 text-right">
              <p className="truncate text-xs text-muted-foreground">
                {t("dailyLabel")}
              </p>
              <p className="mt-0.5 truncate text-[15px] font-bold tabular-nums">
                {t("dailyAfter", {
                  now: money(dailyLimit),
                  after: money(pattern.daily_limit_after),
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
