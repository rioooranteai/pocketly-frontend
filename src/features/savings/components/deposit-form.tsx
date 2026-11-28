"use client";

import { useId, type FormEvent } from "react";
import { useLocale, useTranslations } from "use-intl";

import { DraftNotice } from "@/components/shared/feedback/draft-notice";
import {
  FormFooter,
  ImpactNote,
  MoneyField,
  strong,
} from "@/components/shared/plan/form-parts";
import { savingsApi } from "@/features/savings/api";
import { usePlanPreview } from "@/lib/plan-query";
import { shareOf } from "@/lib/percent";
import { cn, formatCurrency } from "@/lib/utils";
import { useDraftField } from "@/stores/drafts";
import type { PlanTarget } from "@/types/api";

/** This cycle's cash a deposit can come from, and the limit it moves. */
export interface Cash {
  /** Left after bills and planned savings; never below 0. */
  free: number;
  dailyLimit: number;
  daysToPayday: number;
}

/** Unsaved deposit input, one per fund. */
export const depositDraftKey = (id: string) => `deposit:${id}`;

/**
 * How much goes into the fund — only from cash still free this cycle —
 * with one-tap amounts (the usual deposit, whatever fills it up) and
 * what it does to the fund and to the daily limit.
 */
export function DepositForm({
  target,
  cash,
  isPending,
  isError,
  onSubmit,
  onCancel,
}: {
  target: PlanTarget;
  cash: Cash;
  isPending: boolean;
  isError: boolean;
  onSubmit: (amount: number) => void;
  onCancel: () => void;
}) {
  const t = useTranslations("plan.targets.depositForm");
  const locale = useLocale();
  const id = useId();
  const money = (amount: number) => formatCurrency(amount, locale);
  const remaining = Math.max(0, target.goal - target.saved);
  // Starts at the usual deposit, never more than what is left to fill
  // or the cash there is.
  const [amount, setAmount] = useDraftField(
    depositDraftKey(target.id),
    "amount",
    String(Math.min(target.monthly_deposit, remaining, cash.free) || "")
  );
  const value = Number(amount);
  const after = target.saved + value;
  const tooMuch = value > cash.free;
  const valid = value > 0 && !tooMuch;
  const { data: preview } = usePlanPreview(
    valid ? { kind: "deposit", target_id: target.id, amount: value } : null,
    savingsApi.preview
  );

  const quick = [
    {
      label: t("routine", { amount: money(target.monthly_deposit) }),
      value: target.monthly_deposit,
    },
    { label: t("rest", { amount: money(remaining) }), value: remaining },
  ].filter(
    (q, i, all) =>
      q.value > 0 &&
      q.value <= cash.free &&
      all.findIndex((o) => o.value === q.value) === i
  );

  function submit(e: FormEvent) {
    e.preventDefault();
    if (valid && !isPending) onSubmit(value);
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-3.5">
      <DraftNotice draftKey={depositDraftKey(target.id)} />
      <p className="rounded-2xl bg-background/70 px-3.5 py-3 text-[13px]">
        {cash.free > 0
          ? t.rich("available", { amount: money(cash.free), b: strong })
          : t("none")}
      </p>
      <MoneyField
        id={id}
        label={t("amount")}
        value={amount}
        onChange={setAmount}
      />
      {quick.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {quick.map((q) => (
            <button
              key={q.value}
              type="button"
              aria-pressed={value === q.value}
              onClick={() => setAmount(String(q.value))}
              className={cn(
                "h-8 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                value === q.value
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border text-foreground/75 hover:text-foreground"
              )}
            >
              {q.label}
            </button>
          ))}
        </div>
      )}
      {tooMuch && (
        <p role="alert" className="text-xs text-status-stop-strong">
          {t("tooMuch", { amount: money(cash.free) })}
        </p>
      )}
      {valid && preview && (
        <ImpactNote tight={preview.daily_limit_after === 0}>
          <p>
            {t.rich("after", {
              saved: money(after),
              goal: money(target.goal),
              percent: Math.min(100, shareOf(after, target.goal)),
              b: strong,
            })}
          </p>
          <p>
            {t.rich("daily", {
              after: money(preview.daily_limit_after),
              now: money(preview.daily_limit_now),
              b: strong,
            })}
          </p>
        </ImpactNote>
      )}
      <FormFooter
        canSubmit={valid}
        isPending={isPending}
        isError={isError}
        onCancel={onCancel}
      />
    </form>
  );
}
