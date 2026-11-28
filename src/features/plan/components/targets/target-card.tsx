import { Plus } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { WhyButton } from "@/features/plan/components/why-button";
import { DepositDialog } from "@/features/plan/components/targets/deposit-dialog";
import type { Cash } from "@/features/plan/components/targets/deposit-form";
import { ProgressRing } from "@/features/plan/components/targets/progress-ring";
import { isTargetLate, requiredMonthlyDeposit } from "@/features/plan/utils";
import { formatMonth } from "@/lib/dates";
import { shareOf } from "@/lib/percent";
import { cn, formatCurrency, formatDecimal } from "@/lib/utils";
import type { PlanTarget } from "@/types/api";

/**
 * One savings goal: progress, deadline, deposit and when it gets there —
 * with the deposit that would still make the deadline when it won't.
 */
export function TargetCard({
  target,
  cash,
}: {
  target: PlanTarget;
  /** What can still be deposited this cycle. */
  cash: Cash;
}) {
  const t = useTranslations("plan.targets");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);
  const percent = Math.min(100, shareOf(target.saved, target.goal));
  const late = isTargetLate(target);
  const emergency = target.kind === "emergency";
  const months = formatDecimal(target.months_covered ?? 0, locale);
  const deadline = target.deadline
    ? formatMonth(target.deadline, locale)
    : null;
  const required = requiredMonthlyDeposit(target);

  // Two kinds of savings: a fund for a planned purchase, and the
  // emergency fund — the safety net, told apart by its tag.
  const tag = emergency
    ? {
        text: t("tag.emergency", { months }),
        className: "bg-status-warning-tint text-status-warning-strong",
      }
    : { text: t("tag.goal"), className: "bg-muted text-foreground/75" };

  const note =
    late && required !== null && deadline
      ? t("note.late", { amount: money(required), deadline })
      : emergency
        ? t("note.emergency", { months })
        : deadline
          ? t("note.onTrack", { deadline })
          : t("note.open");

  const eta = formatMonth(target.projected_month, locale);
  const etaLine = !deadline
    ? t("line.open", { eta })
    : late
      ? t("line.late", { eta, deadline })
      : t("line.onTrack", { eta, deadline });

  return (
    <li className="flex min-w-0 flex-col rounded-2xl bg-background/70 p-4">
      <span
        className={cn(
          "self-start rounded-full px-2.5 py-0.5 text-[11px] font-bold",
          tag.className
        )}
      >
        {tag.text}
      </span>

      <div className="mt-3 flex items-center gap-3.5">
        <ProgressRing
          percent={percent}
          label={t("percent", { percent })}
          strokeClassName="stroke-primary"
        />
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold">{target.name}</h3>
          <p className="mt-1 text-[13px] font-semibold tabular-nums">
            {t("progress", {
              saved: money(target.saved),
              goal: money(target.goal),
            })}
          </p>
        </div>
      </div>

      {/* Two plain lines instead of a table: what goes in, when it is done. */}
      <div className="mt-4 flex flex-col gap-0.5 text-[13px]">
        <p className="tabular-nums">
          {t("line.deposit", { amount: money(target.monthly_deposit) })}
        </p>
        <p
          className={cn(
            "tabular-nums",
            late
              ? "font-semibold text-status-stop-strong"
              : "text-muted-foreground"
          )}
        >
          {etaLine}
        </p>
      </div>
      <WhyButton title={target.name} className="mt-2 self-start">
        <p>{note}</p>
      </WhyButton>

      <div className="mt-auto pt-4">
        <DepositDialog target={target} cash={cash}>
          <Button
            variant="outline"
            className="h-11 w-full gap-1.5 rounded-full font-semibold sm:h-10"
          >
            <Plus size={15} aria-hidden="true" />
            {t("add")}
          </Button>
        </DepositDialog>
      </div>
    </li>
  );
}
