"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "use-intl";

import { clearDraft, useDraftField } from "@/stores/drafts";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogSplitContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  IncomePreview,
  ManualPreview,
  ScanPreview,
} from "@/features/home/components/balance/log-previews";
import { useCheckBalance } from "@/features/home/hooks/use-check-balance";
import { daysUntil } from "@/features/home/utils";
import { ROUTES } from "@/lib/constants";
import { isApiMocking } from "@/lib/env";
import { cn, formatCurrency, toDateInputValue } from "@/lib/utils";
import type { HomeBalance } from "@/types/api";

/** Days between checks before Pocketly asks again. */
const EVERY_DAYS = 3;
/** Gaps smaller than this are rounding, not a missing purchase. */
const TOLERANCE = 1_000;
/**
 * TEMPORARY, for reviewing the modal: in dummy-data mode it opens on every
 * visit to Beranda, ignoring the 3-day rule and "Nanti saja". Set to false
 * (or delete) once the review is done.
 */
const REVIEW_ALWAYS_OPEN = true;
/** "Nanti saja" pushes the reminder to tomorrow; per browser only. */
const SNOOZE_KEY = "pocketly:balance-snooze";

/** The typed balance, kept while the modal is closed. */
const BALANCE_DRAFT = "balance:check";

type Step = "log" | "check";

/** Never checked, or the last check is EVERY_DAYS old — and not put off today. */
function isDue(balance: HomeBalance): boolean {
  if (typeof window === "undefined") return false;
  if (REVIEW_ALWAYS_OPEN && isApiMocking) return true;
  const last = balance.last_check?.checked_at.slice(0, 10);
  if (last && -daysUntil(last) < EVERY_DAYS) return false;
  try {
    return localStorage.getItem(SNOOZE_KEY) !== toDateInputValue();
  } catch {
    // Storage blocked: just ask, it can be put off again.
    return true;
  }
}

/**
 * "Cocokkan saldo": a pill in the allowance banner, and a modal that also
 * opens by itself once a check is due — never more than once a day, and
 * "Nanti saja" puts it off until tomorrow. Logging what was missed comes
 * first, so the real balance only has to explain what is left.
 */
export function BalanceCheck({ balance }: { balance: HomeBalance }) {
  const t = useTranslations("home.balance");
  // Opens by itself when a check is due. Beranda renders this only once
  // its data has loaded in the browser, so reading storage here is safe.
  const [open, setOpen] = useState(() => isDue(balance));
  const [step, setStep] = useState<Step>("log");
  const check = useCheckBalance();

  // Reset when opening, not when closing: the closing modal fades out
  // with what it showed instead of jumping back to step one mid-fade.
  function onOpenChange(next: boolean) {
    if (next) {
      check.reset();
      setStep("log");
    }
    setOpen(next);
  }

  function later() {
    try {
      localStorage.setItem(SNOOZE_KEY, toDateInputValue());
    } catch {
      // Not saved: it may ask again today, which is harmless.
    }
    onOpenChange(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        className="h-8 shrink-0 rounded-full border border-white/35 bg-white/15 px-3 text-xs font-medium hover:bg-white/25 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
      >
        {t("open")}
      </button>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogSplitContent>
          <DialogTitle className="text-2xl font-semibold tracking-tight text-balance">
            {t(step === "log" ? "logTitle" : "checkTitle")}
          </DialogTitle>
          <DialogDescription className="mt-1.5 text-pretty">
            {step === "log"
              ? lastLoggedText(balance.last_logged_at, t)
              : t("checkHint")}
          </DialogDescription>

          {step === "log" ? (
            <LogStep onLater={later} onNext={() => setStep("check")} />
          ) : (
            <CheckStep
              expected={balance.expected}
              isPending={check.isPending}
              isError={check.isError}
              onBack={() => setStep("log")}
              onSubmit={(data) =>
                check.mutate(data, {
                  onSuccess: () => {
                    clearDraft(BALANCE_DRAFT);
                    onOpenChange(false);
                  },
                })
              }
            />
          )}
        </DialogSplitContent>
      </Dialog>
    </>
  );
}

/** Step one: what to do before checking, and quick ways to log what was missed. */
function LogStep({
  onLater,
  onNext,
}: {
  onLater: () => void;
  onNext: () => void;
}) {
  const t = useTranslations("home.balance");

  return (
    <>
      {/* Option cards, two to a row: a moving thumbnail of the modal each
          one opens, then what it is. */}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <LogOption
          href={`${ROUTES.TRANSACTIONS.LIST}?add=scan`}
          preview={<ScanPreview />}
          title={t("scan")}
          hint={t("scanHint")}
        />
        <LogOption
          href={`${ROUTES.TRANSACTIONS.LIST}?add=manual`}
          preview={<ManualPreview />}
          title={t("manual")}
          hint={t("manualHint")}
        />
        <LogOption
          href={`${ROUTES.PLAN}?tab=income&add=income`}
          preview={<IncomePreview />}
          title={t("income")}
          hint={t("incomeHint")}
        />
      </div>

      <div className="mt-auto flex gap-2 pt-6">
        <Button
          type="button"
          variant="outline"
          className="h-11 flex-1 rounded-full font-semibold"
          onClick={onLater}
        >
          {t("later")}
        </Button>
        <Button
          type="button"
          className="h-11 flex-[1.4] rounded-full font-semibold"
          onClick={onNext}
        >
          {t("next")}
        </Button>
      </div>
    </>
  );
}

/** "Terakhir kamu mencatat 3 hari lalu" — the nudge that starts it all. */
function lastLoggedText(
  lastLogged: string | null,
  t: ReturnType<typeof useTranslations<"home.balance">>
): string {
  if (!lastLogged) return t("neverLogged");
  const days = Math.max(0, -daysUntil(lastLogged.slice(0, 10)));
  return days === 0 ? t("loggedToday") : t("loggedDaysAgo", { count: days });
}

function LogOption({
  href,
  preview,
  title,
  hint,
  className,
}: {
  href: string;
  preview: React.ReactNode;
  title: string;
  hint: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex flex-col rounded-2xl border border-border p-1.5 transition-colors hover:border-foreground/25 hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className
      )}
    >
      <div className="relative h-[104px] overflow-hidden rounded-[12px] bg-muted/70">
        {preview}
      </div>
      <div className="px-1.5 pt-2.5 pb-1.5">
        <p className="text-[13px] font-semibold">{title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
      </div>
    </Link>
  );
}

/**
 * Step two: the real balance, and what the gap says — the records match,
 * something was never logged (offer to log it as one expense), or there
 * is more money than logged (an income not added yet).
 */
function CheckStep({
  expected,
  isPending,
  isError,
  onBack,
  onSubmit,
}: {
  expected: number;
  isPending: boolean;
  isError: boolean;
  onBack: () => void;
  onSubmit: (data: { actual: number; record_difference: boolean }) => void;
}) {
  const t = useTranslations("home.balance");
  const locale = useLocale();
  const id = useId();
  const [actual, setActual] = useDraftField(BALANCE_DRAFT, "actual", "");
  const [record, setRecord] = useDraftField(BALANCE_DRAFT, "record", true);
  const money = (amount: number) => formatCurrency(amount, locale);

  const value = Number(actual);
  const filled = actual !== "";
  const gap = value - expected;
  const tone = !filled
    ? null
    : Math.abs(gap) < TOLERANCE
      ? "match"
      : gap < 0
        ? "less"
        : "more";

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!filled || isPending) return;
    onSubmit({ actual: value, record_difference: tone === "less" && record });
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col">
      <label htmlFor={id} className="mt-6 text-[13px] font-semibold">
        {t("actual")}
      </label>
      <input
        id={id}
        inputMode="numeric"
        autoFocus
        value={actual}
        onChange={(e) => setActual(e.target.value.replace(/\D/g, ""))}
        placeholder="0"
        className="mt-2 h-12 w-full rounded-[12px] border border-border bg-background/60 px-4 text-lg tabular-nums focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      />
      {filled && (
        <p className="mt-1 text-xs text-muted-foreground tabular-nums">
          {money(value)}
        </p>
      )}

      {tone && (
        <div
          role="status"
          className={cn(
            "mt-4 flex flex-col gap-2 rounded-2xl px-3.5 py-3 text-[13px] leading-relaxed",
            tone === "match"
              ? "bg-status-safe-tint text-status-safe-strong"
              : tone === "less"
                ? "bg-status-stop-tint text-status-stop-strong"
                : "bg-status-warning-tint text-status-warning-strong"
          )}
        >
          <p>
            {tone === "match"
              ? t("match")
              : t(tone, { amount: money(Math.abs(gap)) })}
          </p>
          {tone === "less" && (
            <label className="flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={record}
                onChange={(e) => setRecord(e.target.checked)}
                className="h-4 w-4 accent-current"
              />
              {t("record", { amount: money(Math.abs(gap)) })}
            </label>
          )}
        </div>
      )}

      {isError && (
        <p role="alert" className="mt-3 text-sm text-status-stop-strong">
          {t("failed")}
        </p>
      )}
      <div className="mt-auto flex gap-2 pt-6">
        <Button
          type="button"
          variant="outline"
          className="h-11 flex-1 rounded-full font-semibold"
          onClick={onBack}
        >
          {t("back")}
        </Button>
        <Button
          type="submit"
          disabled={!filled || isPending}
          className="h-11 flex-[1.4] rounded-full font-semibold"
        >
          {isPending ? t("saving") : t("save")}
        </Button>
      </div>
    </form>
  );
}
