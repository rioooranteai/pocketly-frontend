"use client";

import { ImagePlus } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "use-intl";

import { DraftNotice } from "@/components/shared/feedback/draft-notice";
import { clearDraft, useDraftField } from "@/stores/drafts";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogSplitContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AddButton,
  FIELD,
  FormFooter,
  ImpactNote,
  LABEL,
  MoneyField,
  strong,
} from "@/features/plan/components/form-parts";
import { useAddWish } from "@/features/plan/hooks/use-savings-mutations";
import { dailyLimitAfter, formatShortDate } from "@/features/plan/utils";
import { formatCurrency } from "@/lib/utils";
import type { CreatePlanWishlistRequest, PlanResponse } from "@/types/api";

/** Unsaved "Tambah wishlist" input; the photo stays in memory only. */
const WISH_DRAFT = "wish:add";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/** "Tambah wishlist": the section's add button and its modal. */
export function WishDialog({ plan }: { plan: PlanResponse }) {
  const t = useTranslations("plan.wishlist");
  const add = useAddWish();
  const [open, setOpen] = useState(false);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) add.reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <AddButton label={t("add")} />
      </DialogTrigger>
      <DialogSplitContent>
        <DialogHeader>
          <DialogTitle>{t("form.title")}</DialogTitle>
          <DialogDescription>{t("form.description")}</DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex flex-1 flex-col">
          <WishForm
            plan={plan}
            isPending={add.isPending}
            isError={add.isError}
            onSubmit={(data) =>
              add.mutate(data, {
                onSuccess: () => {
                  clearDraft(WISH_DRAFT);
                  onOpenChange(false);
                },
              })
            }
            onCancel={() => onOpenChange(false)}
          />
        </div>
      </DialogSplitContent>
    </Dialog>
  );
}

/**
 * Name, price and — if the user wants — a photo. It is held until
 * payday; the note says what buying it today would do instead.
 */
function WishForm({
  plan,
  isPending,
  isError,
  onSubmit,
  onCancel,
}: {
  plan: PlanResponse;
  isPending: boolean;
  isError: boolean;
  onSubmit: (data: CreatePlanWishlistRequest) => void;
  onCancel: () => void;
}) {
  const t = useTranslations("plan.wishlist.form");
  const tActions = useTranslations("plan.formActions");
  const locale = useLocale();
  const ids = { name: useId(), amount: useId(), photo: useId() };
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useDraftField(WISH_DRAFT, "name", "");
  const [amount, setAmount] = useDraftField(WISH_DRAFT, "amount", "");
  const [image, setImage] = useDraftField<string | null>(
    WISH_DRAFT,
    "image",
    null,
    { memory: true }
  );
  const [photoError, setPhotoError] = useState(false);

  const value = Number(amount);
  const valid = name.trim() !== "" && value > 0;
  const money = (n: number) => formatCurrency(n, locale);
  const after = dailyLimitAfter(
    plan.allocation.remaining,
    value,
    plan.days_to_payday
  );

  function pickPhoto(file: File | undefined) {
    if (!file) return;
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError(true);
      return;
    }
    setPhotoError(false);
    // A data URL, so the photo travels in the JSON body as is.
    const reader = new FileReader();
    reader.onload = () => setImage(String(reader.result));
    reader.readAsDataURL(file);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid || isPending) return;
    onSubmit({ name: name.trim(), amount: value, image_url: image });
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-3.5">
      <DraftNotice draftKey={WISH_DRAFT} />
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

      <div>
        <label htmlFor={ids.photo} className={LABEL}>
          {`${t("photo")} (${tActions("optional")})`}
        </label>
        <input
          ref={fileRef}
          id={ids.photo}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => {
            pickPhoto(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        {image ? (
          <div className="mt-1.5 flex items-center gap-3">
            {/* A data URL from the user's own file. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt=""
              className="h-16 w-16 rounded-xl object-cover"
            />
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-full px-3.5 text-xs"
              onClick={() => fileRef.current?.click()}
            >
              {t("photoChange")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="h-9 rounded-full px-3.5 text-xs"
              onClick={() => setImage(null)}
            >
              {t("photoRemove")}
            </Button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mt-1.5 flex h-20 w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-background/70 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex items-center gap-1.5 font-medium">
              <ImagePlus size={16} aria-hidden="true" />
              {t("photoAdd")}
            </span>
            <span className="text-[11px]">{t("photoHint")}</span>
          </button>
        )}
        {photoError && (
          <p role="alert" className="mt-1 text-xs text-status-stop-strong">
            {t("photoTooBig")}
          </p>
        )}
      </div>

      <ImpactNote tight={value > 0 && after === 0}>
        <p>
          {t("hold", {
            date: formatShortDate(plan.wishlist.recheck_date, locale),
          })}
        </p>
        {value > 0 && (
          <p>
            {t.rich("impact", {
              after: money(after),
              now: money(plan.allocation.daily_limit),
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
