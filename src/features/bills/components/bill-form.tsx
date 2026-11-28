"use client";

import { useId, type FormEvent } from "react";
import { useLocale, useTranslations } from "use-intl";

import { DraftNotice } from "@/components/shared/feedback/draft-notice";
import { DatePicker } from "@/components/ui/date-picker";
import { Select } from "@/components/ui/select";
import {
  FIELD,
  FormFooter,
  ImpactNote,
  LABEL,
  MoneyField,
  Segmented,
  strong,
} from "@/components/shared/plan/form-parts";
import { billsApi } from "@/features/bills/api";
import { usePlanPreview } from "@/lib/plan-query";
import { formatMonth, monthFromNow } from "@/lib/dates";
import { cn, formatCurrency, toDateInputValue } from "@/lib/utils";
import { useDraftField } from "@/stores/drafts";
import type { CreateBillRequest } from "@/types/api";

type Kind = CreateBillRequest["kind"];
const KINDS = ["monthly", "once", "debt"] as const satisfies readonly Kind[];
const TIMES = Array.from({ length: 36 }, (_, i) => i + 1);

/**
 * Three kinds in plain words — every month, just once, or a debt paid in
 * parts — and only the questions each one needs. A debt also says how
 * much is owed in all and when it ends.
 */
export function BillForm({
  draftKey,
  isPending,
  isError,
  onSubmit,
  onCancel,
}: {
  draftKey: string;
  isPending: boolean;
  isError: boolean;
  onSubmit: (data: CreateBillRequest) => void;
  onCancel: () => void;
}) {
  const t = useTranslations("plan.bills.form");
  const locale = useLocale();
  const ids = { name: useId(), amount: useId(), due: useId(), times: useId() };
  const [kind, setKind] = useDraftField<Kind>(draftKey, "kind", "monthly");
  const [name, setName] = useDraftField(draftKey, "name", "");
  const [amount, setAmount] = useDraftField(draftKey, "amount", "");
  const [due, setDue] = useDraftField(draftKey, "due", toDateInputValue());
  const [times, setTimes] = useDraftField(draftKey, "times", "6");

  const value = Number(amount);
  const debt = kind === "debt";
  const valid = name.trim() !== "" && value > 0 && due !== "";
  const money = (n: number) => formatCurrency(n, locale);
  const { data: preview } = usePlanPreview(
    value > 0 ? { kind: "bill", amount: value } : null,
    billsApi.preview
  );

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid || isPending) return;
    onSubmit({
      kind,
      name: name.trim(),
      amount: value,
      due_date: due,
      ...(debt ? { times_left: Number(times) } : {}),
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-3.5">
      <DraftNotice draftKey={draftKey} />
      <div>
        <Segmented
          label={t("kind")}
          value={kind}
          onChange={setKind}
          options={KINDS.map((k) => ({ value: k, label: t(`kinds.${k}`) }))}
        />
        <p className="mt-1.5 text-xs text-muted-foreground">
          {t(`hints.${kind}`)}
        </p>
      </div>

      <div>
        <label htmlFor={ids.name} className={LABEL}>
          {t("name")}
        </label>
        <input
          id={ids.name}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t(`placeholders.${kind}`)}
          className={FIELD}
        />
      </div>

      <MoneyField
        id={ids.amount}
        label={t(kind === "once" ? "amount" : "perMonth")}
        value={amount}
        onChange={setAmount}
      />

      <div className={cn(debt && "grid grid-cols-2 gap-3")}>
        <div>
          <label htmlFor={ids.due} className={LABEL}>
            {t("due")}
          </label>
          <DatePicker
            id={ids.due}
            value={due}
            onChange={setDue}
            className="mt-1.5"
          />
        </div>
        {debt && (
          <div>
            <label htmlFor={ids.times} className={LABEL}>
              {t("timesLeft")}
            </label>
            <Select
              id={ids.times}
              value={times}
              onChange={setTimes}
              options={TIMES.map((n) => ({
                value: String(n),
                label: t("timesOption", { count: n }),
              }))}
              className="mt-1.5"
            />
          </div>
        )}
      </div>

      {value > 0 && preview && (
        <ImpactNote tight={preview.daily_limit_after === 0}>
          {debt && (
            <p>
              {t.rich("impact.debt", {
                total: money(value * Number(times)),
                month: formatMonth(
                  monthFromNow(Number(times) - 1, new Date(due)),
                  locale
                ),
                b: strong,
              })}
            </p>
          )}
          <p>
            {t.rich("impact.daily", {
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
