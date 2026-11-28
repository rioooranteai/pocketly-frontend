"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "use-intl";

import {
  Dialog,
  DialogDescription,
  DialogSplitContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { LogOptions } from "@/features/home/components/balance/log-options";
import {
  DONE_PUT_OFF_DAYS,
  putOffReminder,
  readReminderPutOff,
} from "@/features/home/reminder-schedule";
import { isLogReminderDue } from "@/features/home/utils";
import { daysUntil } from "@/lib/dates";
import { useAutoModal } from "@/stores/auto-modal";
import type { HomeBalance } from "@/types/api";

/** This modal's name in the auto-modal slot. */
const SLOT = "log-reminder";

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
      isLogReminderDue(balance.last_logged_at, readReminderPutOff()) &&
      claim(SLOT)
  );
  const [open, setOpenState] = useState(openedByItself);

  // Once a day: closing it any way (Esc, outside click) keeps it quiet
  // until tomorrow; the buttons may push that further.
  useEffect(() => {
    if (openedByItself) putOffReminder(1);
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
    putOffReminder(days);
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
          <LogOptions
            onLater={() => close(1)}
            onDone={() => close(DONE_PUT_OFF_DAYS)}
          />
        </DialogSplitContent>
      </Dialog>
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
