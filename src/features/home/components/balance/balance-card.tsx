"use client";

import { useId, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCheckBalance } from "@/features/home/hooks/use-check-balance";
import { formatShortDate } from "@/features/home/utils";
import { cn, formatCurrency } from "@/lib/utils";
import type { HomeBalance } from "@/types/api";

/** Gaps smaller than this are rounding, not a missing purchase. */
const TOLERANCE = 1_000;

/**
 * "Saldo seharusnya": what the user should have on hand by the records,
 * with "Cocokkan saldo" to check it against the real money — the only way
 * to catch spending that was never logged.
 */
export function BalanceCard({ balance }: { balance: HomeBalance }) {
  const t = useTranslations("home.balance");
  const locale = useLocale();
  const check = balance.last_check;

  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-card px-5 py-4">
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold">{t("title")}</h2>
        <p className="mt-0.5 text-[24px] leading-tight font-medium tracking-tight tabular-nums">
          {formatCurrency(balance.expected, locale)}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {check
            ? t("lastCheck", {
                date: formatShortDate(check.checked_at.slice(0, 10), locale),
              })
            : t("never")}
        </p>
      </div>
      <BalanceDialog expected={balance.expected} />
    </section>
  );
}

function BalanceDialog({ expected }: { expected: number }) {
  const t = useTranslations("home.balance");
  const check = useCheckBalance();
  const [open, setOpen] = useState(false);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) check.reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="h-11 shrink-0 rounded-full px-4 font-semibold sm:h-10"
        >
          {t("check")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("check")}</DialogTitle>
          <DialogDescription>{t("hint")}</DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          {open && (
            <BalanceForm
              expected={expected}
              isPending={check.isPending}
              isError={check.isError}
              onSubmit={(data) =>
                check.mutate(data, { onSuccess: () => onOpenChange(false) })
              }
              onCancel={() => onOpenChange(false)}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * The real balance, and what it says about the records: they match,
 * something was bought and never logged (offer to log the gap), or there
 * is more money than logged (likely an income not added yet).
 */
function BalanceForm({
  expected,
  isPending,
  isError,
  onSubmit,
  onCancel,
}: {
  expected: number;
  isPending: boolean;
  isError: boolean;
  onSubmit: (data: { actual: number; record_difference: boolean }) => void;
  onCancel: () => void;
}) {
  const t = useTranslations("home.balance");
  const locale = useLocale();
  const id = useId();
  const [actual, setActual] = useState("");
  const [record, setRecord] = useState(true);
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
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <p className="rounded-2xl bg-background/70 px-3.5 py-3 text-[13px]">
        {t("expected", { amount: money(expected) })}
      </p>
      <div>
        <label
          htmlFor={id}
          className="text-xs font-medium text-muted-foreground"
        >
          {t("actual")}
        </label>
        <input
          id={id}
          inputMode="numeric"
          value={actual}
          onChange={(e) => setActual(e.target.value.replace(/\D/g, ""))}
          placeholder="0"
          className="mt-1.5 h-11 w-full rounded-xl border border-border bg-background/70 px-3 text-sm tabular-nums focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        />
        {filled && (
          <p className="mt-1 text-xs text-muted-foreground tabular-nums">
            {money(value)}
          </p>
        )}
      </div>

      {tone && (
        <div
          role="status"
          className={cn(
            "flex flex-col gap-2 rounded-2xl px-3.5 py-3 text-[13px] leading-relaxed",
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
        <p role="alert" className="text-sm text-status-stop-strong">
          {t("failed")}
        </p>
      )}
      <div className="mt-1 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-10 rounded-full px-4"
          onClick={onCancel}
        >
          {t("cancel")}
        </Button>
        <Button
          type="submit"
          disabled={!filled || isPending}
          className="h-10 rounded-full px-5 font-semibold"
        >
          {isPending ? t("saving") : t("save")}
        </Button>
      </div>
    </form>
  );
}
