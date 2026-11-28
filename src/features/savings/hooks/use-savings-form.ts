import { useTranslations } from "use-intl";

import { savingsApi } from "@/features/savings/api";
import { usePlanPreview } from "@/lib/plan-query";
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
  const { daily_limit: dailyLimit, bills } = plan.allocation;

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
  const deadline = monthFromNow(Number(months));
  const { data: preview, isStale } = usePlanPreview(
    target > already
      ? { kind: "savings_target", goal: target, saved: already, deadline }
      : null,
    savingsApi.preview
  );
  // The backend's answer; 0 while the goal is already met.
  const deposit = target > already ? (preview?.monthly_deposit ?? null) : 0;
  const after = preview?.daily_limit_after ?? dailyLimit;

  function toRequest(): CreatePlanTargetRequest {
    return {
      kind,
      name: emergency ? t("emergencyName") : name.trim(),
      goal: target,
      saved: already,
      deadline,
      monthly_deposit: deposit ?? 0,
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
      /** Null until the backend has answered. */
      deposit,
      after,
      dailyLimit: preview?.daily_limit_now ?? dailyLimit,
      tight: (deposit ?? 0) > 0 && after === 0,
    },
    // Saved only with the deposit the user has seen, for what they typed:
    // not while the answer for an earlier goal is still on screen.
    valid:
      target > 0 &&
      deposit !== null &&
      !isStale &&
      (emergency || name.trim() !== ""),
    toRequest,
  };
}

export type SavingsPreview = ReturnType<typeof useSavingsForm>["preview"];
