"use client";

import { ImagePlus } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { LABEL } from "@/features/plan/components/form-parts";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/**
 * An optional photo of the wish. Read into a data URL, so it travels in
 * the JSON body as is; anything over 5 MB is refused with a note.
 */
export function PhotoField({
  id,
  label,
  image,
  onChange,
}: {
  id: string;
  label: string;
  image: string | null;
  onChange: (image: string | null) => void;
}) {
  const t = useTranslations("plan.wishlist.form");
  const fileRef = useRef<HTMLInputElement>(null);
  const [tooBig, setTooBig] = useState(false);
  const browse = () => fileRef.current?.click();

  function pick(file: File | undefined) {
    if (!file) return;
    if (file.size > MAX_PHOTO_BYTES) {
      setTooBig(true);
      return;
    }
    setTooBig(false);
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.readAsDataURL(file);
  }

  return (
    <div>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <input
        ref={fileRef}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => {
          pick(e.target.files?.[0]);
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
            onClick={browse}
          >
            {t("photoChange")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="h-9 rounded-full px-3.5 text-xs"
            onClick={() => onChange(null)}
          >
            {t("photoRemove")}
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={browse}
          className="mt-1.5 flex h-20 w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-background/70 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex items-center gap-1.5 font-medium">
            <ImagePlus size={16} aria-hidden="true" />
            {t("photoAdd")}
          </span>
          <span className="text-[11px]">{t("photoHint")}</span>
        </button>
      )}
      {tooBig && (
        <p role="alert" className="mt-1 text-xs text-status-stop-strong">
          {t("photoTooBig")}
        </p>
      )}
    </div>
  );
}
