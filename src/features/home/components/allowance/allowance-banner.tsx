import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "use-intl";

import { AllowanceProgress } from "@/features/home/components/allowance/allowance-progress";
import { AllowanceReasonText } from "@/features/home/components/allowance/allowance-reason";
import { CloudPattern } from "@/features/home/components/allowance/cloud-pattern";
import { headlineLevel } from "@/features/home/status";
import { STATUS_STYLE } from "@/lib/status-style";
import { greetingOf } from "@/features/home/utils";
import { ALLOCATION_SECTIONS, ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth";
import type { HomeAllowance } from "@/types/api";

/**
 * The verdict for today, and the loudest thing on the screen: the state
 * of the user's money in two lines, why it is that way in one, and the
 * day's spending in a single pill. The amount is only in the pill — a
 * second figure in the headline would invite recalculating the day.
 * On Stop it also links to what Pocketly did about it, in Rencana.
 */
export function AllowanceBanner({
  allowance,
  action,
}: {
  allowance: HomeAllowance;
  /** A pill at the top right, e.g. "Update catatan". */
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
        "relative flex min-w-0 flex-col overflow-hidden rounded-[20px] px-6 py-5 text-white @xl/main:px-8",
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
        {action && (
          <div className="flex shrink-0 items-center gap-2">{action}</div>
        )}
      </div>

      <h2 className="relative mt-2.5 max-w-[40ch] text-2xl leading-[1.2] font-semibold tracking-tight @xl/main:text-[30px]">
        {t(`allowance.headline.${level}.line1`)}
        <br />
        {t(`allowance.headline.${level}.line2`)}
      </h2>

      <p className="relative mt-2 max-w-[52ch] text-sm leading-relaxed text-white/90">
        <AllowanceReasonText reason={allowance.reason} />
      </p>

      <div className="relative mt-auto flex flex-wrap items-center gap-3 pt-4">
        <AllowanceProgress allowance={allowance} />
        {allowance.status === "stop" && (
          <Link
            href={`${ROUTES.PLAN}#${ALLOCATION_SECTIONS.rebalance}`}
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-status-stop-strong transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent focus-visible:outline-none"
          >
            {t("allowance.seeRebalance")}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  );
}
