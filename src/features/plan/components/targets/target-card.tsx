import { MoreVertical, Plus } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/features/plan/components/targets/progress-ring";
import {
  formatMonth,
  isTargetLate,
  requiredMonthlyDeposit,
  shareOf,
} from "@/features/plan/utils";
import { cn, formatCurrency, formatDecimal } from "@/lib/utils";
import type { PlanTarget } from "@/types/api";

/**
 * One savings goal: progress, deadline, deposit and when it gets there —
 * with the deposit that would still make the deadline when it won't.
 */
export function TargetCard({ target }: { target: PlanTarget }) {
  const t = useTranslations("plan.targets");
  const tPlan = useTranslations("plan");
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

  const tag = target.is_primary
    ? { text: t("tag.primary"), className: "bg-btn-dark text-white" }
    : emergency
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

  return (
    <li className="flex min-w-0 flex-col rounded-[20px] bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
            tag.className
          )}
        >
          {tag.text}
        </span>
        <button
          type="button"
          disabled
          aria-label={t("actions", { name: target.name })}
          className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground"
        >
          <MoreVertical size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="mt-2 flex items-center gap-3.5">
        <ProgressRing
          percent={percent}
          label={t("percent", { percent })}
          strokeClassName={
            target.is_primary
              ? "stroke-primary"
              : emergency
                ? "stroke-status-warning"
                : "stroke-category-transportation-foreground"
          }
        />
        <div className="min-w-0">
          <h3 className="truncate text-[17px] font-semibold">{target.name}</h3>
          <p className="mt-1 text-sm font-semibold tabular-nums">
            {t("progress", {
              saved: money(target.saved),
              goal: money(target.goal),
            })}
          </p>
        </div>
      </div>

      <dl className="mt-4 flex flex-col gap-2 rounded-2xl bg-background/70 px-3.5 py-3 text-[13px]">
        <Row label={t("deadline")} value={deadline ?? t("noDeadline")} />
        <Row
          label={t("monthly")}
          value={t("perMonth", { amount: money(target.monthly_deposit) })}
        />
        <Row
          label={t("eta")}
          value={formatMonth(target.projected_month, locale)}
          valueClassName={
            late
              ? "text-status-stop-strong"
              : target.deadline
                ? "text-status-safe-strong"
                : undefined
          }
        />
      </dl>
      <p
        className={cn(
          "mt-2.5 text-xs leading-relaxed",
          late ? "text-status-stop-strong" : "text-muted-foreground"
        )}
      >
        {note}
      </p>

      {/* Deposits come with editing. */}
      <div className="mt-auto pt-4">
        <Button
          disabled
          title={tPlan("soon")}
          className="h-10 w-full gap-1.5 rounded-full font-semibold"
        >
          <Plus size={15} aria-hidden="true" />
          {t("add")}
        </Button>
      </div>
    </li>
  );
}

function Row({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("font-semibold tabular-nums", valueClassName)}>
        {value}
      </dd>
    </div>
  );
}
