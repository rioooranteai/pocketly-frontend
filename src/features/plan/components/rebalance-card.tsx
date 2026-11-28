import Link from "next/link";
import { useLocale, useTranslations } from "use-intl";

import { AssistantAvatar } from "@/components/shared/assistant-avatar";
import { strong } from "@/features/plan/components/form-parts";
import { ROUTES } from "@/lib/constants";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanRebalance, PlanRebalanceStep } from "@/types/api";

/**
 * Shown when Dompet spent past the plan. Pocketly has already balanced
 * it, in its fixed order, so this says what it did — nothing to choose
 * or undo. When the money still doesn't reach payday it says so plainly
 * and asks to talk it through; it never suggests borrowing.
 */
export function RebalanceCard({
  id,
  rebalance,
  dailyLimit,
}: {
  /** Beranda's Stop banner links here (`/plan#id`). */
  id: string;
  rebalance: PlanRebalance;
  dailyLimit: number;
}) {
  const t = useTranslations("plan.rebalance");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);
  const short = rebalance.still_short > 0;

  const stepText = (step: PlanRebalanceStep) =>
    step.kind === "wishlist_deferred"
      ? t("steps.wishlist_deferred", { count: step.count })
      : t.rich(`steps.${step.kind}`, {
          target: step.target,
          amount: money(step.amount),
          b: strong,
        });

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(
        "scroll-mt-4 rounded-[20px] border p-5",
        short
          ? "border-status-stop-strong/25 bg-status-stop-tint"
          : "border-status-warning-strong/20 bg-status-warning-tint"
      )}
    >
      <div className="flex items-start gap-3">
        <AssistantAvatar />
        <div className="min-w-0">
          <h2 id={`${id}-title`} className="text-[15px] font-semibold">
            {t("title")}
          </h2>
          <p className="mt-1 text-[13px] text-foreground/80">
            {t.rich("body", { amount: money(rebalance.shortfall), b: strong })}
          </p>
        </div>
      </div>

      <ol className="mt-4 flex list-decimal flex-col gap-1.5 pl-[3.25rem] text-[13px] marker:text-muted-foreground">
        {rebalance.steps.map((step, i) => (
          <li key={`${step.kind}-${i}`}>{stepText(step)}</li>
        ))}
      </ol>
      <p className="mt-2 pl-11 text-xs text-muted-foreground">
        {t("untouched")}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pl-11">
        <p
          role={short ? "alert" : undefined}
          className={cn(
            "text-[13px]",
            short && "font-semibold text-status-stop-strong"
          )}
        >
          {short
            ? t("stillShort", { amount: money(rebalance.still_short) })
            : t.rich("covered", { daily: money(dailyLimit), b: strong })}
        </p>
        <Link
          href={`${ROUTES.CHATBOT}?intent=report`}
          className="inline-flex h-10 items-center rounded-full border border-foreground/15 bg-card px-4 text-[13px] font-semibold hover:bg-card/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {t("discuss")}
        </Link>
      </div>
    </section>
  );
}
