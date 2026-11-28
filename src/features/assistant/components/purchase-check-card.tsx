"use client";

import { ArrowRight, Check, CircleAlert, CircleX } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn, formatCurrency } from "@/lib/utils";
import type { AssistantPurchaseCheck, FinancialStatus } from "@/types/api";

const VERDICT: Record<
  FinancialStatus,
  { icon: typeof Check; className: string }
> = {
  safe: {
    icon: Check,
    className: "bg-status-safe-tint text-status-safe-strong",
  },
  warning: {
    icon: CircleAlert,
    className: "bg-status-warning-tint text-status-warning-strong",
  },
  stop: {
    icon: CircleX,
    className: "bg-status-stop-tint text-status-stop-strong",
  },
};

/**
 * "Aman dibeli?" answered as a card: the verdict, and what the purchase
 * does to the daily limit until payday. The reasoning stays behind
 * "Kenapa?", so the answer itself reads at a glance.
 */
export function PurchaseCheckCard({
  check,
}: {
  check: AssistantPurchaseCheck;
}) {
  const t = useTranslations("assistant.check");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);
  const { icon: Icon, className } = VERDICT[check.verdict];

  return (
    <div className="mt-2.5 w-full max-w-sm rounded-2xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{check.item}</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {money(check.amount)}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
            className
          )}
        >
          <Icon size={13} aria-hidden="true" />
          {t(`verdict.${check.verdict}`)}
        </span>
      </div>

      <div className="mt-3 rounded-xl bg-background/70 px-3 py-2.5">
        <p className="text-[11px] text-muted-foreground">{t("daily")}</p>
        <p className="mt-0.5 flex items-center gap-2 text-sm tabular-nums">
          <span className="text-muted-foreground">
            {money(check.daily_limit_now)}
          </span>
          <ArrowRight
            size={14}
            aria-hidden="true"
            className="text-muted-foreground"
          />
          <span className="font-semibold">
            {money(check.daily_limit_after)}
          </span>
        </p>
      </div>

      <Dialog>
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            className="mt-2 h-8 rounded-full px-2.5 text-xs font-semibold text-primary-strong"
          >
            {t("why")}
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogTitle className="pr-8 text-lg font-semibold">
            {t("whyTitle", { item: check.item })}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {t("whyDescription")}
          </DialogDescription>
          <ul className="mt-2 flex flex-col gap-2.5 text-sm leading-relaxed">
            {check.reasons.map((reason) => (
              <li key={reason} className="flex gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                />
                {reason}
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}
