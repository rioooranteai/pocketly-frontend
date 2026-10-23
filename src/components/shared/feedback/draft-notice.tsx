"use client";

import { useState } from "react";
import { History } from "lucide-react";
import { useTranslations } from "use-intl";

import { clearDraft, hasDraft } from "@/stores/drafts";

/**
 * "Melanjutkan isian terakhir · Mulai baru": shown at the top of a form
 * that reopened with a draft, so old input never looks like a bug — and
 * one tap throws it away.
 */
export function DraftNotice({ draftKey }: { draftKey: string }) {
  const t = useTranslations("common");
  // Only drafts that existed when the form opened, not the one being typed.
  const [shown, setShown] = useState(() => hasDraft(draftKey));
  if (!shown) return null;

  return (
    <div className="mb-3 flex items-center justify-between gap-3 rounded-[12px] bg-muted/70 px-3 py-2 text-xs">
      <span className="flex items-center gap-1.5 text-muted-foreground">
        <History size={13} aria-hidden="true" />
        {t("draftResumed")}
      </span>
      <button
        type="button"
        onClick={() => {
          clearDraft(draftKey);
          setShown(false);
        }}
        className="font-semibold text-primary-strong hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {t("draftDiscard")}
      </button>
    </div>
  );
}
