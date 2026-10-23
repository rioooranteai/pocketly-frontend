"use client";

import { useId, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "use-intl";

import { clearDraft, useDraftField } from "@/stores/drafts";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogSplitContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { strong } from "@/features/plan/components/form-parts";
import { useCloseCycle } from "@/features/plan/hooks/use-close-cycle";
import { cn, formatCurrency } from "@/lib/utils";
import type { PlanCycleClose, PlanTarget } from "@/types/api";

/**
 * On payday, once: the cycle that ended left money over. The banner says
 * how much; closing it asks where that money goes and shows what moves on
 * by itself — recurring bills, installments, the wishlist check.
 */
export function CycleCloseBanner({
  close,
  targets,
}: {
  close: PlanCycleClose;
  targets: PlanTarget[];
}) {
  const t = useTranslations("plan.cycleClose");
  const locale = useLocale();
  const done = useCloseCycle();
  const [open, setOpen] = useState(false);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) done.reset();
  }

  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-primary/10 px-5 py-4">
      <div className="min-w-0">
        <p className="text-[15px] font-semibold">
          {t.rich("banner", {
            amount: formatCurrency(close.leftover, locale),
            b: strong,
          })}
        </p>
        <p className="mt-0.5 text-[13px] text-muted-foreground">
          {t("bannerHint")}
        </p>
      </div>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogTrigger asChild>
          <Button className="h-11 shrink-0 rounded-full px-4 font-semibold sm:h-10">
            {t("open")}
          </Button>
        </DialogTrigger>
        <DialogSplitContent>
          <DialogHeader>
            <DialogTitle>{t("title")}</DialogTitle>
            <DialogDescription>{t("description")}</DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex flex-1 flex-col">
            <CycleCloseForm
              close={close}
              targets={targets}
              isPending={done.isPending}
              isError={done.isError}
              onSubmit={(targetId) =>
                done.mutate(
                  { target_id: targetId },
                  {
                    onSuccess: () => {
                      clearDraft(CYCLE_DRAFT);
                      onOpenChange(false);
                    },
                  }
                )
              }
              onCancel={() => onOpenChange(false)}
            />
          </div>
        </DialogSplitContent>
      </Dialog>
    </section>
  );
}

/** Where the leftover goes, kept while the modal is closed. */
const CYCLE_DRAFT = "cycle:close";

/** "Keep it" is the empty value; any other is a fund's id. */
const KEEP = "";

function CycleCloseForm({
  close,
  targets,
  isPending,
  isError,
  onSubmit,
  onCancel,
}: {
  close: PlanCycleClose;
  targets: PlanTarget[];
  isPending: boolean;
  isError: boolean;
  onSubmit: (targetId: string | null) => void;
  onCancel: () => void;
}) {
  const t = useTranslations("plan.cycleClose");
  const locale = useLocale();
  const name = useId();
  const money = (amount: number) => formatCurrency(amount, locale);
  // The emergency fund first while it is short, it is the safety net.
  const suggested =
    targets.find((x) => x.kind === "emergency" && x.saved < x.goal) ??
    targets[0];
  const [choice, setChoice] = useDraftField(
    CYCLE_DRAFT,
    "choice",
    suggested?.id ?? KEEP
  );

  const options = [
    ...targets.map((target) => ({
      value: target.id,
      label: target.name,
      hint: t("fundHint", {
        saved: money(target.saved),
        goal: money(target.goal),
      }),
    })),
    { value: KEEP, label: t("keep"), hint: t("keepHint") },
  ];

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!isPending) onSubmit(choice === KEEP ? null : choice);
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-4">
      <fieldset>
        <legend className="text-[13px] font-semibold">
          {t("where", { amount: money(close.leftover) })}
        </legend>
        <div className="mt-2 flex flex-col gap-1.5">
          {options.map((option) => (
            <label
              key={option.value || "keep"}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors",
                choice === option.value
                  ? "border-primary bg-primary/5"
                  : "border-border hover:bg-muted/50"
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={choice === option.value}
                onChange={() => setChoice(option.value)}
                className="h-4 w-4 accent-primary"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">
                  {option.label}
                </span>
                <span className="block truncate text-xs text-muted-foreground tabular-nums">
                  {option.hint}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <p className="text-[13px] font-semibold">{t("automatic")}</p>
        <ul className="mt-2 flex flex-col gap-1.5 rounded-2xl bg-background/70 px-3.5 py-3 text-[13px]">
          <li>{t("bills", { count: close.recurring_bills })}</li>
          <li>{t("installments", { count: close.installments })}</li>
          <li>
            {t("wishlist", {
              count: close.wishlist_checked,
              safe: close.wishlist_safe,
            })}
          </li>
        </ul>
      </div>

      {isError && (
        <p role="alert" className="text-sm text-status-stop-strong">
          {t("failed")}
        </p>
      )}
      <div className="mt-auto flex justify-end gap-2 pt-2">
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
          disabled={isPending}
          className="h-10 rounded-full px-5 font-semibold"
        >
          {isPending ? t("saving") : t("submit")}
        </Button>
      </div>
    </form>
  );
}
