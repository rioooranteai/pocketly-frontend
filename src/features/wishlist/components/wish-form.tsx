"use client";

import { useId, type FormEvent } from "react";
import { useLocale, useTranslations } from "use-intl";

import { DraftNotice } from "@/components/shared/feedback/draft-notice";
import {
  FIELD,
  FormFooter,
  ImpactNote,
  LABEL,
  MoneyField,
  strong,
} from "@/components/shared/plan/form-parts";
import { PhotoField } from "@/features/wishlist/components/photo-field";
import { wishlistApi } from "@/features/wishlist/api";
import { usePlanPreview } from "@/lib/plan-query";
import { formatShortDate } from "@/lib/dates";
import { formatCurrency } from "@/lib/utils";
import { useDraftField } from "@/stores/drafts";
import type { CreatePlanWishlistRequest, PlanResponse } from "@/types/api";

/**
 * Name, price and — if the user wants — a photo. It is held until
 * payday; the note says what buying it today would do instead. The photo
 * stays in memory only, never in the saved draft.
 */
export function WishForm({
  plan,
  draftKey,
  isPending,
  isError,
  onSubmit,
  onCancel,
}: {
  plan: PlanResponse;
  draftKey: string;
  isPending: boolean;
  isError: boolean;
  onSubmit: (data: CreatePlanWishlistRequest) => void;
  onCancel: () => void;
}) {
  const t = useTranslations("plan.wishlist.form");
  const tActions = useTranslations("plan.formActions");
  const locale = useLocale();
  const ids = { name: useId(), amount: useId(), photo: useId() };
  const [name, setName] = useDraftField(draftKey, "name", "");
  const [amount, setAmount] = useDraftField(draftKey, "amount", "");
  const [image, setImage] = useDraftField<string | null>(
    draftKey,
    "image",
    null,
    { memory: true }
  );

  const value = Number(amount);
  const valid = name.trim() !== "" && value > 0;
  const money = (n: number) => formatCurrency(n, locale);
  const { data: preview } = usePlanPreview(
    value > 0 ? { kind: "purchase", amount: value } : null,
    wishlistApi.preview
  );

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid || isPending) return;
    onSubmit({ name: name.trim(), amount: value, image_url: image });
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-3.5">
      <DraftNotice draftKey={draftKey} />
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
        id={ids.amount}
        label={t("amount")}
        value={amount}
        onChange={setAmount}
      />
      <PhotoField
        id={ids.photo}
        label={`${t("photo")} (${tActions("optional")})`}
        image={image}
        onChange={setImage}
      />

      <ImpactNote tight={preview?.daily_limit_after === 0}>
        <p>
          {t("hold", {
            date: formatShortDate(plan.wishlist.recheck_date, locale),
          })}
        </p>
        {value > 0 && preview && (
          <p>
            {t.rich("impact", {
              after: money(preview.daily_limit_after),
              now: money(preview.daily_limit_now),
              b: strong,
            })}
          </p>
        )}
      </ImpactNote>

      <FormFooter
        canSubmit={valid}
        isPending={isPending}
        isError={isError}
        onCancel={onCancel}
      />
    </form>
  );
}
