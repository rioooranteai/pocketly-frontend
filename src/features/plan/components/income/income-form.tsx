"use client";

import { useId, type FormEvent } from "react";
import { useLocale, useTranslations } from "use-intl";

import { DraftNotice } from "@/components/shared/feedback/draft-notice";
import { useDraftField } from "@/stores/drafts";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Select } from "@/components/ui/select";
import { cn, formatCurrency, toDateInputValue } from "@/lib/utils";
import type {
  CreatePlanIncomeRequest,
  IncomeSource,
  PlanIncomeEntry,
} from "@/types/api";

/** Categories offered for each type; "other" closes both lists. */
const SCHEDULED_SOURCES: IncomeSource[] = [
  "salary",
  "allowance",
  "scholarship",
  "benefit",
  "pension",
  "rent",
  "retainer",
  "interest",
  "side_job",
  "other",
];
const EXTRA_SOURCES: IncomeSource[] = [
  "freelance",
  "dividend",
  "capital_gain",
  "bonus",
  "gift",
  "other",
];

const DAYS_OF_MONTH = Array.from({ length: 28 }, (_, i) => i + 1);

const FIELD =
  "mt-1.5 h-11 w-full rounded-[12px] border border-border bg-background/70 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const LABEL = "text-xs font-medium text-muted-foreground";

/**
 * The income form, shared by "Tambah pemasukan" and the detail panel's
 * edit mode: scheduled (monthly, with the day it lands) or an extra
 * (one-off, with the date it came in), each with its own categories.
 */
export function IncomeForm({
  initial,
  defaultDay,
  isPending,
  isError,
  onSubmit,
  onCancel,
  draftKey,
}: {
  /** Where unsaved input is kept while the modal is closed (adding only). */
  draftKey?: string;
  /** The entry being edited; omitted when adding a new one. */
  initial?: PlanIncomeEntry;
  /** Day preselected for a new scheduled income (the payday). */
  defaultDay: number;
  isPending: boolean;
  isError: boolean;
  onSubmit: (data: CreatePlanIncomeRequest) => void;
  onCancel: () => void;
}) {
  const t = useTranslations("plan.income");
  const locale = useLocale();
  const ids = {
    source: useId(),
    name: useId(),
    amount: useId(),
    day: useId(),
    date: useId(),
  };

  const startsScheduled = initial ? initial.kind === "recurring" : true;
  const [isScheduled, setIsScheduled] = useDraftField(
    draftKey,
    "isScheduled",
    startsScheduled
  );
  // Each type remembers its own category, so switching back keeps it.
  const [scheduledSource, setScheduledSource] = useDraftField<IncomeSource>(
    draftKey,
    "scheduledSource",
    initial && startsScheduled ? initial.source : "salary"
  );
  const [extraSource, setExtraSource] = useDraftField<IncomeSource>(
    draftKey,
    "extraSource",
    initial && !startsScheduled ? initial.source : "freelance"
  );
  const [name, setName] = useDraftField(draftKey, "name", initial?.name ?? "");
  const [amount, setAmount] = useDraftField(
    draftKey,
    "amount",
    initial ? String(initial.amount) : ""
  );
  const [day, setDay] = useDraftField(
    draftKey,
    "day",
    String(Math.min(28, initial?.day_of_month ?? defaultDay))
  );
  const [date, setDate] = useDraftField(
    draftKey,
    "date",
    initial && !startsScheduled ? initial.received_on : toDateInputValue()
  );

  const source = isScheduled ? scheduledSource : extraSource;
  const setSource = isScheduled ? setScheduledSource : setExtraSource;
  const sources = isScheduled ? SCHEDULED_SOURCES : EXTRA_SOURCES;
  const value = Number(amount);
  const valid = name.trim() !== "" && value > 0;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid || isPending) return;
    onSubmit(
      isScheduled
        ? {
            kind: "recurring",
            source,
            name: name.trim(),
            amount: value,
            day_of_month: Number(day),
          }
        : {
            kind: "one_off",
            source,
            name: name.trim(),
            amount: value,
            received_on: date,
          }
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-3.5">
      {draftKey && <DraftNotice draftKey={draftKey} />}
      <div>
        <p className={LABEL}>{t("form.type")}</p>
        <div
          role="group"
          aria-label={t("form.type")}
          className="mt-1.5 grid grid-cols-2 gap-1 rounded-full bg-background p-1"
        >
          {[true, false].map((scheduled) => (
            <button
              key={String(scheduled)}
              type="button"
              aria-pressed={isScheduled === scheduled}
              onClick={() => setIsScheduled(scheduled)}
              className={cn(
                "h-9 rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isScheduled === scheduled
                  ? "bg-card text-foreground shadow-sm"
                  : "text-foreground/70 hover:text-foreground"
              )}
            >
              {t(scheduled ? "form.salary" : "form.extra")}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor={ids.source} className={LABEL}>
          {t("form.category")}
        </label>
        <Select
          id={ids.source}
          value={source}
          onChange={setSource}
          options={sources.map((s) => ({
            value: s,
            label: t(`sources.${s}`),
          }))}
          className="mt-1.5"
        />
      </div>

      <div>
        <label htmlFor={ids.name} className={LABEL}>
          {t("form.name")}
        </label>
        <input
          id={ids.name}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t(
            isScheduled
              ? "form.salaryNamePlaceholder"
              : "form.extraNamePlaceholder"
          )}
          className={FIELD}
        />
      </div>

      <div>
        <label htmlFor={ids.amount} className={LABEL}>
          {t(isScheduled ? "form.salaryAmount" : "form.amount")}
        </label>
        <input
          id={ids.amount}
          inputMode="numeric"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
          placeholder="0"
          className={cn(FIELD, "tabular-nums")}
        />
        {value > 0 && (
          <p className="mt-1 text-xs text-muted-foreground tabular-nums">
            {formatCurrency(value, locale)}
          </p>
        )}
      </div>

      {isScheduled ? (
        <div>
          <label htmlFor={ids.day} className={LABEL}>
            {t("form.day")}
          </label>
          <Select
            id={ids.day}
            value={day}
            onChange={setDay}
            options={DAYS_OF_MONTH.map((d) => ({
              value: String(d),
              label: t("form.dayOption", { day: d }),
            }))}
            className="mt-1.5"
          />
          <p className="mt-1.5 text-xs text-muted-foreground">
            {t("form.dayHint")}
          </p>
        </div>
      ) : (
        <div>
          <label htmlFor={ids.date} className={LABEL}>
            {t("form.date")}
          </label>
          <DatePicker
            id={ids.date}
            value={date}
            max={toDateInputValue()}
            onChange={setDate}
            className="mt-1.5"
          />
        </div>
      )}

      {isError && (
        <p role="alert" className="text-sm text-status-stop-strong">
          {t("form.failed")}
        </p>
      )}

      <div className="mt-auto flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          className="h-10 rounded-full px-4"
          onClick={onCancel}
        >
          {t("form.cancel")}
        </Button>
        <Button
          type="submit"
          disabled={!valid || isPending}
          className="h-10 rounded-full px-5 font-semibold"
        >
          {isPending ? t("form.saving") : t("form.save")}
        </Button>
      </div>
    </form>
  );
}
