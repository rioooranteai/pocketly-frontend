"use client";

import { useId, type FormEvent } from "react";
import { useLocale, useTranslations } from "use-intl";

import { DraftNotice } from "@/components/shared/feedback/draft-notice";
import { Select } from "@/components/ui/select";
import {
  FIELD,
  FormFooter,
  LABEL,
  MoneyField,
  Segmented,
} from "@/features/plan/components/form-parts";
import { SavingsImpact } from "@/features/plan/components/targets/savings-impact";
import {
  COVER,
  useSavingsForm,
  type SavingsDraft,
} from "@/features/plan/hooks/use-savings-form";
import { formatMonth, monthFromNow } from "@/features/plan/utils";
import type { CreatePlanTargetRequest, PlanResponse } from "@/types/api";

/** Deadlines offered: the next three years, month by month. */
const MONTHS = Array.from({ length: 36 }, (_, i) => i + 1);

/**
 * "Tambah tabungan": a savings goal or the emergency fund. Only a few
 * questions each; Pocketly works out the monthly deposit and shows what
 * it does to the daily limit before anything is saved.
 */
export function SavingsForm({
  plan,
  draft,
  draftKey,
  isPending,
  isError,
  onSubmit,
  onCancel,
}: {
  plan: PlanResponse;
  draft?: SavingsDraft;
  /** Where unsaved input is kept while the modal is closed. */
  draftKey: string;
  isPending: boolean;
  isError: boolean;
  onSubmit: (data: CreatePlanTargetRequest) => void;
  onCancel: () => void;
}) {
  const t = useTranslations("plan.targets.form");
  const tActions = useTranslations("plan.formActions");
  const locale = useLocale();
  const ids = {
    name: useId(),
    goal: useId(),
    deadline: useId(),
    saved: useId(),
    expense: useId(),
  };
  const form = useSavingsForm({ plan, draft, draftKey });
  const f = form.fields;
  // There is only one emergency fund.
  const hasEmergency = plan.targets.some((x) => x.kind === "emergency");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (form.valid && !isPending) onSubmit(form.toRequest());
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-3.5">
      <DraftNotice draftKey={draftKey} />
      <div>
        <Segmented
          label={t("kind")}
          value={f.kind}
          onChange={f.setKind}
          options={[
            { value: "goal", label: t("goal") },
            {
              value: "emergency",
              label: hasEmergency ? t("emergencyExists") : t("emergency"),
              disabled: hasEmergency || draft !== undefined,
            },
          ]}
        />
        <p className="mt-1.5 text-xs text-muted-foreground">
          {t(form.emergency ? "emergencyHint" : "goalHint")}
        </p>
      </div>

      {form.emergency ? (
        <>
          <MoneyField
            id={ids.expense}
            label={t("expense")}
            hint={t("expenseHint")}
            value={f.expense}
            onChange={f.setExpense}
          />
          <Segmented
            label={t("cover")}
            value={f.cover}
            onChange={f.setCover}
            options={COVER.map((c) => ({
              value: c,
              label: t("coverOption", { count: Number(c) }),
            }))}
          />
        </>
      ) : (
        <>
          <div>
            <label htmlFor={ids.name} className={LABEL}>
              {t("name")}
            </label>
            <input
              id={ids.name}
              value={f.name}
              onChange={(e) => f.setName(e.target.value)}
              placeholder={t("namePlaceholder")}
              className={FIELD}
            />
          </div>
          <MoneyField
            id={ids.goal}
            label={t("amount")}
            value={f.goal}
            onChange={f.setGoal}
          />
        </>
      )}

      <div>
        <label htmlFor={ids.deadline} className={LABEL}>
          {t(form.emergency ? "readyBy" : "deadline")}
        </label>
        <Select
          id={ids.deadline}
          value={f.months}
          onChange={f.setMonths}
          options={MONTHS.map((n) => ({
            value: String(n),
            label: t("monthOption", {
              month: formatMonth(monthFromNow(n), locale),
              count: n,
            }),
          }))}
          className="mt-1.5"
        />
      </div>

      <MoneyField
        id={ids.saved}
        label={`${t("saved")} (${tActions("optional")})`}
        value={f.saved}
        onChange={f.setSaved}
      />

      <SavingsImpact preview={form.preview} emergency={form.emergency} />

      <FormFooter
        canSubmit={form.valid}
        isPending={isPending}
        isError={isError}
        onCancel={onCancel}
      />
    </form>
  );
}
