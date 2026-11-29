"use client";

import { useTranslations } from "use-intl";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { ConversationDetail } from "@/features/assistant/components/history/conversation-detail";
import { ConversationList } from "@/features/assistant/components/history/conversation-list";

/**
 * Asisten's history: a panel from the right, so the chat keeps its full
 * width. It lists past conversations and opens one in place, read-only.
 */
export function ConversationHistory({
  open,
  onOpenChange,
  openId,
  onOpenIdChange,
  currentId,
  onAskAgain,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The past conversation shown, or null for the list. */
  openId: string | null;
  onOpenIdChange: (id: string | null) => void;
  /** The conversation in the chat right now. */
  currentId: string | null;
  onAskAgain: (question: string) => void;
}) {
  const t = useTranslations("assistant.history");

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="max-w-[420px]">
        <div className="px-6 pt-6 pr-16 pb-4">
          <SheetTitle className="text-lg font-semibold">
            {t("title")}
          </SheetTitle>
          <SheetDescription className="mt-1 text-xs text-pretty text-muted-foreground">
            {t("hint")}
          </SheetDescription>
        </div>

        {openId ? (
          <ConversationDetail
            id={openId}
            onBack={() => onOpenIdChange(null)}
            onAskAgain={onAskAgain}
          />
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto pb-6 scrollbar-none">
            <ConversationList
              currentId={currentId}
              onOpen={onOpenIdChange}
              onBackToChat={() => onOpenChange(false)}
            />
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
