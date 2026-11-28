"use client";

import { useId, type FormEvent } from "react";
import { useTranslations } from "use-intl";

import { DraftNotice } from "@/components/shared/feedback/draft-notice";
import { DatePicker } from "@/components/ui/date-picker";
import { Select } from "@/components/ui/select";
import {
  FIELD,
  FormFooter,
  LABEL,
  MoneyField,
} from "@/features/plan/components/form-parts";
import { toDateInputValue } from "@/lib/utils";
import { useDraftField } from "@/stores/drafts";
import type {
  CreatePlanIncomeRequest,
  IncomeSource,
  PlanIncomeEntry,
} from "@/types/api";

/** Categories offered for each kind; "other" closes both lists. */
const SOURCES: Record<PlanIncomeEntry["kind"], IncomeSource[]> = {
  recurring: [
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
  ],
  one_off: ["freelance", "dividend", "capital_gain", "bonus", "gift", "other"],
};

const DAYS_OF_MONTH = Array.from({ length: 28 }, (_, i) => i + 1);

/**
 * The income form, shared by the add modals and the detail panel's edit
 * mode. The kind is fixed by where it opens: scheduled income (monthly,
 * with the day it lands) is set up in Rencana, an extra (one-off, with
 * the date it came in) is logged in Dompet. Each has its own categories.
 */
export function IncomeForm({
  initial,
  defaultDay,
  isPending,
  isError,
  onSubmit,
  onCancel,
  draftKey,
  kind,
}: {
  /** Scheduled ("recurring") or an extra ("one_off"). */
  kind: PlanIncomeEntry["kind"];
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
  const ids = {
    source: useId(),
    name: useId(),
    amount: useId(),
    day: useId(),
    date: useId(),
  };
  const isScheduled = kind === "recurring";

  const [source, setSource] = useDraftField<IncomeSource>(
    draftKey,
    "source",
    initial?.source ?? SOURCES[kind][0]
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
    initial && !isScheduled ? initial.received_on : toDateInputValue()
  );
  const valid = name.trim() !== "" && Number(amount) > 0;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid || isPending) return;
    const base = { source, name: name.trim(), amount: Number(amount) };
    onSubmit(
      isScheduled
        ? { ...base, kind: "recurring", day_of_month: Number(day) }
        : { ...base, kind: "one_off", received_on: date }
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-3.5">
      {draftKey && <DraftNotice draftKey={draftKey} />}
      <div>
        <label htmlFor={ids.source} className={LABEL}>
          {t("form.category")}
        </label>
        <Select
          id={ids.source}
          value={source}
          onChange={setSource}
          options={SOURCES[kind].map((s) => ({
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

      <MoneyField
        id={ids.amount}
        label={t(isScheduled ? "form.salaryAmount" : "form.amount")}
        value={amount}
        onChange={setAmount}
      />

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

      <FormFooter
        canSubmit={valid}
        isPending={isPending}
        isError={isError}
        onCancel={onCancel}
      />
    </form>
  );
}
