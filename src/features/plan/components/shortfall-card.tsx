"use client";

import { useId, useState, type FormEvent } from "react";
import { CircleAlert } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogSplitContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import {
  FormFooter,
  LABEL,
  MoneyField,
} from "@/features/plan/components/form-parts";
import { useWithdraw } from "@/features/plan/hooks/use-savings-mutations";
import { formatCurrency, toDateInputValue } from "@/lib/utils";
import type { PlanResponse, PlanTarget } from "@/types/api";

/** "Saya akan berhemat" hides the card for the rest of the day. */
const DISMISS_KEY = "pocketly:shortfall-ok";

function dismissedToday(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === toDateInputValue();
  } catch {
    return false;
  }
}

/**
 * Shown when Dompet has spent past what the plan left for the
 * day-to-day. It says by how much and lets the user choose how to cover
 * it — nothing is moved by itself: take it from a savings fund, put off
 * the wishlist, or tighten up until payday.
 */
export function ShortfallCard({
  plan,
  wishlistSection,
}: {
  plan: PlanResponse;
  /** Id of the wishlist section, for "Tunda wishlist" to jump to. */
  wishlistSection: string;
}) {
  const t = useTranslations("plan.shortfall");
  const locale = useLocale();
  const [hidden, setHidden] = useState(dismissedToday);
  const [withdrawing, setWithdrawing] = useState(false);
  const shortfall = -plan.allocation.remaining;
  const funds = plan.targets.filter((target) => target.saved > 0);

  if (shortfall <= 0 || hidden) return null;

  function tighten() {
    try {
      localStorage.setItem(DISMISS_KEY, toDateInputValue());
    } catch {
      // Not saved: it shows again on the next visit, which is harmless.
    }
    setHidden(true);
  }

  return (
    <section
      role="status"
      className="rounded-[20px] border border-status-stop-strong/25 bg-status-stop-tint p-5"
    >
      <div className="flex items-start gap-3">
        <CircleAlert
          size={20}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-status-stop-strong"
        />
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold text-status-stop-strong">
            {t("title", { amount: formatCurrency(shortfall, locale) })}
          </h2>
          <p className="mt-1 text-[13px] text-foreground/80">{t("body")}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 pl-8">
        {funds.length > 0 && (
          <Button
            type="button"
            onClick={() => setWithdrawing(true)}
            className="h-10 rounded-full px-4 text-[13px] font-semibold"
          >
            {t("fromSavings")}
          </Button>
        )}
        {plan.wishlist.items.length > 0 && (
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              document
                .getElementById(wishlistSection)
                ?.scrollIntoView({ block: "start" })
            }
            className="h-10 rounded-full bg-card px-4 text-[13px] font-semibold"
          >
            {t("wishlist")}
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          onClick={tighten}
          className="h-10 rounded-full px-4 text-[13px] font-semibold"
        >
          {t("tighten")}
        </Button>
      </div>

      {funds.length > 0 && (
        <WithdrawDialog
          open={withdrawing}
          onOpenChange={setWithdrawing}
          funds={funds}
          shortfall={shortfall}
        />
      )}
    </section>
  );
}

/** Takes money back out of one fund, starting at what covers the gap. */
function WithdrawDialog({
  open,
  onOpenChange,
  funds,
  shortfall,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  funds: PlanTarget[];
  shortfall: number;
}) {
  const t = useTranslations("plan.shortfall.withdraw");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);
  const id = useId();
  const withdraw = useWithdraw();
  const [fundId, setFundId] = useState(funds[0].id);
  const fund = funds.find((f) => f.id === fundId) ?? funds[0];
  const [amount, setAmount] = useState(() =>
    String(Math.min(shortfall, funds[0].saved))
  );
  const value = Number(amount);
  const tooMuch = value > fund.saved;
  const valid = value > 0 && !tooMuch;

  function pickFund(next: string) {
    setFundId(next);
    const picked = funds.find((f) => f.id === next);
    if (picked) setAmount(String(Math.min(shortfall, picked.saved)));
  }

  function close(next: boolean) {
    onOpenChange(next);
    if (!next) withdraw.reset();
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid || withdraw.isPending) return;
    withdraw.mutate(
      { id: fund.id, amount: value },
      { onSuccess: () => close(false) }
    );
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogSplitContent>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>
            {t("description", { amount: money(shortfall) })}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="mt-4 flex flex-1 flex-col gap-3.5">
          <div>
            <label htmlFor={`${id}-fund`} className={LABEL}>
              {t("fund")}
            </label>
            <Select
              id={`${id}-fund`}
              value={fundId}
              onChange={pickFund}
              className="mt-1.5"
              options={funds.map((f) => ({
                value: f.id,
                label: `${f.name} · ${money(f.saved)}`,
              }))}
            />
          </div>
          <MoneyField
            id={`${id}-amount`}
            label={t("amount")}
            value={amount}
            onChange={setAmount}
          />
          {tooMuch ? (
            <p role="alert" className="text-xs text-status-stop-strong">
              {t("tooMuch", { amount: money(fund.saved) })}
            </p>
          ) : (
            valid && (
              <p className="rounded-2xl bg-background/70 px-3.5 py-3 text-[13px]">
                {value >= shortfall
                  ? t("covers", { left: money(fund.saved - value) })
                  : t("partly", { gap: money(shortfall - value) })}
              </p>
            )
          )}
          <FormFooter
            canSubmit={valid}
            isPending={withdraw.isPending}
            isError={withdraw.isError}
            onCancel={() => close(false)}
          />
        </form>
      </DialogSplitContent>
    </Dialog>
  );
}
