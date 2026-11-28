import { useTranslations } from "use-intl";

import { dailyLimitAfter, depositFor } from "@/features/plan/utils";
import { monthFromNow } from "@/lib/dates";
import { useDraftField } from "@/stores/drafts";
import type {
  CreatePlanTargetRequest,
  PlanResponse,
  PlanTarget,
} from "@/types/api";

/** How many months of spending the emergency fund should cover. */
export const COVER = ["3", "6", "12"] as const;
export type Cover = (typeof COVER)[number];

/** A fund started from somewhere else — a wishlist item. */
export interface SavingsDraft {
  name: string;
  goal: number;
  fromWishlistId: string;
}

/**
 * "Tambah tabungan"'s state, kept as a draft while the modal is closed,
 * and the preview it shows: the monthly deposit the goal needs and what
 * that leaves of the daily limit.
 */
export function useSavingsForm({
  plan,
  draft,
  draftKey,
}: {
  plan: PlanResponse;
  draft?: SavingsDraft;
  draftKey: string;
}) {
  const t = useTranslations("plan.targets.form");
  const { free, daily_limit: dailyLimit, bills } = plan.allocation;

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
  const months = emergency ? emergencyMonths : goalMonths;
  const target = emergency ? Number(expense) * Number(cover) : Number(goal);
  const already = Number(saved);
  const deposit = depositFor(target, already, Number(months));
  const after = dailyLimitAfter(free, deposit, plan.days_to_payday);

  function toRequest(): CreatePlanTargetRequest {
    return {
      kind,
      name: emergency ? t("emergencyName") : name.trim(),
      goal: target,
      saved: already,
      deadline: monthFromNow(Number(months)),
      monthly_deposit: deposit,
      ...(emergency ? { monthly_expense: Number(expense) } : {}),
      ...(draft ? { from_wishlist_id: draft.fromWishlistId } : {}),
    };
  }

  return {
    fields: {
      kind,
      setKind,
      name,
      setName,
      goal,
      setGoal,
      saved,
      setSaved,
      expense,
      setExpense,
      cover,
      setCover,
      months,
      setMonths: emergency ? setEmergencyMonths : setGoalMonths,
    },
    emergency,
    preview: {
      target,
      already,
      deposit,
      after,
      dailyLimit,
      tight: deposit > 0 && after === 0,
    },
    valid: target > 0 && (emergency || name.trim() !== ""),
    toRequest,
  };
}

export type SavingsPreview = ReturnType<typeof useSavingsForm>["preview"];
