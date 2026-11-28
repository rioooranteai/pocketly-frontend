"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "use-intl";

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
import { daysUntil, isLogReminderDue } from "@/features/home/utils";
import { ROUTES } from "@/lib/constants";
import { cn, toDateInputValue } from "@/lib/utils";
import { useAutoModal } from "@/stores/auto-modal";
import type { HomeBalance } from "@/types/api";

/** This modal's name in the auto-modal slot. */
const SLOT = "log-reminder";

/** How long "Sudah semua" keeps the reminder quiet. */
const DONE_PUT_OFF_DAYS = 3;
/**
 * The first day the reminder may open by itself again: tomorrow after it
 * opened or after "Nanti saja", DONE_PUT_OFF_DAYS later after "Sudah semua".
 * Only a lower bound — it still waits for a gap in logging. Per browser.
 */
const NEXT_KEY = "pocketly:balance-next";

function putOff(days: number) {
  const next = new Date();
  next.setDate(next.getDate() + days);
  try {
    localStorage.setItem(NEXT_KEY, toDateInputValue(next));
  } catch {
    // Not saved: it may ask again sooner, which is harmless.
  }
}

function readPutOff(): string | null {
  try {
    return localStorage.getItem(NEXT_KEY);
  } catch {
    // Storage blocked: treat as not put off; at worst it asks once a visit.
    return null;
  }
}

/**
 * "Update catatan": a pill in the allowance banner, and a modal that also
 * opens by itself when nothing was logged for a while (see
 * isLogReminderDue), at most once a day. "Nanti saja" puts it off until
 * tomorrow. It takes turns with the agent's report (see useAutoModal):
 * when the report is already showing, the reminder stays quiet this visit.
 */
export function BalanceCheck({ balance }: { balance: HomeBalance }) {
  const t = useTranslations("home.balance");
  const claim = useAutoModal((s) => s.claim);
  const release = useAutoModal((s) => s.release);
  // Beranda renders this only once its data has loaded in the browser, so
  // reading storage here is safe.
  const [openedByItself] = useState(
    () =>
      typeof window !== "undefined" &&
      isLogReminderDue(balance.last_logged_at, readPutOff()) &&
      claim(SLOT)
  );
  const [open, setOpenState] = useState(openedByItself);

  // Once a day: closing it any way (Esc, outside click) keeps it quiet
  // until tomorrow; the buttons may push that further.
  useEffect(() => {
    if (openedByItself) putOff(1);
  }, [openedByItself]);

  // Leaving Beranda with it open must not keep the slot.
  useEffect(() => () => release(SLOT), [release]);

  // Opened by hand it holds the slot too, so a report waits behind it.
  function setOpen(next: boolean) {
    if (next) claim(SLOT);
    else release(SLOT);
    setOpenState(next);
  }

  function close(days: number) {
    putOff(days);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="h-8 shrink-0 rounded-full border border-white/35 bg-white/15 px-3 text-xs font-medium hover:bg-white/25 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
      >
        {t("open")}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogSplitContent>
          <DialogTitle className="text-2xl font-semibold tracking-tight text-balance">
            {t("logTitle")}
          </DialogTitle>
          <DialogDescription className="mt-1.5 text-pretty">
            {lastLoggedText(balance.last_logged_at, t)}
          </DialogDescription>

          <LogStep
            onLater={() => close(1)}
            onDone={() => close(DONE_PUT_OFF_DAYS)}
          />
        </DialogSplitContent>
      </Dialog>
    </>
  );
}

/** Quick ways to log what was missed since the last time. */
function LogStep({
  onLater,
  onDone,
}: {
  onLater: () => void;
  onDone: () => void;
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
          href={`${ROUTES.TRANSACTIONS.LIST}?tab=income&add=income`}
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
          onClick={onDone}
        >
          {t("done")}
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
