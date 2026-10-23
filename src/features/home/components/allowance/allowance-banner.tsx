import type { ReactNode } from "react";
import { useTranslations } from "use-intl";

import { AllowanceProgress } from "@/features/home/components/allowance/allowance-progress";
import { AllowanceReasonText } from "@/features/home/components/allowance/allowance-reason";
import { CloudPattern } from "@/features/home/components/allowance/cloud-pattern";
import { STATUS_STYLE, headlineLevel } from "@/features/home/status";
import { greetingOf } from "@/features/home/utils";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth";
import type { HomeAllowance } from "@/types/api";

/**
 * The verdict for today, and the loudest thing on the screen: the state
 * of the user's money in two lines, why it is that way in one, and the
 * day's spending in a single pill. The amount is only in the pill — a
 * second figure in the headline would invite recalculating the day.
 */
export function AllowanceBanner({
  allowance,
  action,
}: {
  allowance: HomeAllowance;
  /** An extra pill beside "Lihat rincian", e.g. "Cocokkan saldo". */
  action?: ReactNode;
}) {
  const t = useTranslations("home");
  const firstName = useAuthStore((s) => s.user?.name)
    ?.trim()
    .split(/\s+/)[0];
  const level = headlineLevel(allowance.status, allowance.level);

  return (
    <section
      className={cn(
        "relative flex min-w-0 flex-col overflow-hidden rounded-[20px] px-6 py-5 text-white sm:px-8",
        STATUS_STYLE[allowance.status].hero
      )}
    >
      <CloudPattern />

      <div className="relative flex items-center justify-between gap-4">
        {firstName ? (
          <p className="text-xs font-semibold tracking-[0.14em] text-white/90 uppercase">
            {t(`greeting.${greetingOf()}`, { name: firstName })}
          </p>
        ) : (
          <span />
        )}
        <div className="flex shrink-0 items-center gap-2">
          {action}
          {/* Leads to the allowance breakdown, which isn't built yet. */}
          <button
            type="button"
            disabled
            className="h-8 shrink-0 rounded-full border border-white/35 bg-white/15 px-3 text-xs font-medium"
          >
            {t("allowance.details")}
          </button>
        </div>
      </div>

      <h2 className="relative mt-2.5 max-w-[40ch] text-2xl leading-[1.2] font-semibold tracking-tight sm:text-[30px]">
        {t(`allowance.headline.${level}.line1`)}
        <br />
        {t(`allowance.headline.${level}.line2`)}
      </h2>

      <p className="relative mt-2 max-w-[52ch] text-sm leading-relaxed text-white/90">
        <AllowanceReasonText reason={allowance.reason} />
      </p>

      <div className="relative mt-auto flex pt-4">
        <AllowanceProgress allowance={allowance} />
      </div>
    </section>
  );
}
