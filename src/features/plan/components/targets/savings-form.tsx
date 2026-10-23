"use client";

import { useId, type FormEvent } from "react";
import { useLocale, useTranslations } from "use-intl";

import { DraftNotice } from "@/components/shared/feedback/draft-notice";
import { useDraftField } from "@/stores/drafts";
import { Select } from "@/components/ui/select";
import {
  FIELD,
  FormFooter,
  ImpactNote,
  LABEL,
  MoneyField,
  Segmented,
  strong,
} from "@/features/plan/components/form-parts";
import {
  dailyLimitAfter,
  depositFor,
  formatMonth,
  monthFromNow,
} from "@/features/plan/utils";
import { formatCurrency } from "@/lib/utils";
import type {
  CreatePlanTargetRequest,
  PlanResponse,
  PlanTarget,
} from "@/types/api";

/** Deadlines offered: the next three years, month by month. */
const MONTHS = Array.from({ length: 36 }, (_, i) => i + 1);
/** How many months of spending the emergency fund should cover. */
const COVER = ["3", "6", "12"] as const;
type Cover = (typeof COVER)[number];

/** A fund started from somewhere else — a wishlist item. */
export interface SavingsDraft {
  name: string;
  goal: number;
  fromWishlistId: string;
}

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
  const { free, daily_limit: dailyLimit, bills } = plan.allocation;
  // There is only one emergency fund.
  const hasEmergency = plan.targets.some((x) => x.kind === "emergency");

  const [kind, setKind] = useDraftField<PlanTarget["kind"]>(
    draftKey,
    "kind",
    "goal"
  );
  const [name, setName] = useDraftField(draftKey, "name", draft?.name ?? "");
  const [goal, setGoal] = useDraftField(
    draftKey,
    "goal",
    draft ? String(draft.goal) : ""
  );
  const [saved, setSaved] = useDraftField(draftKey, "saved", "");
  // Each kind keeps its own deadline, so switching back keeps it.
  const [goalMonths, setGoalMonths] = useDraftField(
    draftKey,
    "goalMonths",
    "6"
  );
  const [emergencyMonths, setEmergencyMonths] = useDraftField(
    draftKey,
    "emergencyMonths",
    "12"
  );
  // A month of spending: the bills plus a month of the daily limit.
  const [expense, setExpense] = useDraftField(
    draftKey,
    "expense",
    String(Math.round((bills + dailyLimit * 30) / 100_000) * 100_000)
  );
  const [cover, setCover] = useDraftField<Cover>(draftKey, "cover", "3");

  const emergency = kind === "emergency";
  const months = Number(emergency ? emergencyMonths : goalMonths);
  const target = emergency ? Number(expense) * Number(cover) : Number(goal);
  const already = Number(saved);
  const deposit = depositFor(target, already, months);
  const after = dailyLimitAfter(free, deposit, plan.days_to_payday);
  const tight = deposit > 0 && after === 0;
  const valid = target > 0 && (emergency || name.trim() !== "");
  const money = (amount: number) => formatCurrency(amount, locale);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid || isPending) return;
    onSubmit({
      kind,
      name: emergency ? t("emergencyName") : name.trim(),
      goal: target,
      saved: already,
      deadline: monthFromNow(months),
      monthly_deposit: deposit,
      ...(emergency ? { monthly_expense: Number(expense) } : {}),
      ...(draft ? { from_wishlist_id: draft.fromWishlistId } : {}),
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
          {t(emergency ? "emergencyHint" : "goalHint")}
        </p>
      </div>

      {emergency ? (
        <>
          <MoneyField
            id={ids.expense}
            label={t("expense")}
            hint={t("expenseHint")}
            value={expense}
            onChange={setExpense}
          />
          <Segmented
            label={t("cover")}
            value={cover}
            onChange={setCover}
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
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("namePlaceholder")}
              className={FIELD}
            />
          </div>
          <MoneyField
            id={ids.goal}
            label={t("amount")}
            value={goal}
            onChange={setGoal}
          />
        </>
      )}

      <div>
        <label htmlFor={ids.deadline} className={LABEL}>
          {t(emergency ? "readyBy" : "deadline")}
        </label>
        <Select
          id={ids.deadline}
          value={emergency ? emergencyMonths : goalMonths}
          onChange={emergency ? setEmergencyMonths : setGoalMonths}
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
        value={saved}
        onChange={setSaved}
      />

      {target > 0 && (
        <ImpactNote tight={tight}>
          {already >= target ? (
            <p>{t("impact.done")}</p>
          ) : (
            <>
              <p>
                {emergency
                  ? t.rich("impact.emergency", {
                      goal: money(target),
                      deposit: money(deposit),
                      b: strong,
                    })
                  : t.rich("impact.goal", {
                      deposit: money(deposit),
                      b: strong,
                    })}
              </p>
              <p>
                {tight
                  ? t("impact.tight")
                  : t.rich("impact.daily", {
                      after: money(after),
                      now: money(dailyLimit),
                      b: strong,
                    })}
              </p>
            </>
          )}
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
