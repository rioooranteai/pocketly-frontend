"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { useTranslations } from "use-intl";

import { AssistantAvatar } from "@/components/shared/assistant-avatar";
import { DocumentTitle } from "@/components/shared/i18n/document-title";
import { Button } from "@/components/ui/button";
import { Composer } from "@/features/assistant/components/composer";
import { EmptyState } from "@/features/assistant/components/empty-state";
import { MessageList } from "@/features/assistant/components/message-list";
import { useSendMessage } from "@/features/assistant/hooks/use-assistant";
import { useAssistantStore } from "@/features/assistant/store";

/**
 * Asisten: a chat that answers from the user's own plan and Dompet —
 * "aman dibeli?", what is left, the bills, saving up. It asks before it
 * judges and never moves money itself. It is a main destination of its
 * own; the sidebar's "Mau beli sesuatu?" opens it with the question
 * already started (`?intent=buy`), and an agent report's "Diskusikan"
 * opens it to talk that report through (`?intent=report`). `aside` sits
 * beside the chat: the page puts the agent's report history there.
 */
export function AssistantView({ aside }: { aside?: ReactNode }) {
  const t = useTranslations("assistant");
  const messages = useAssistantStore((state) => state.messages);
  const clear = useAssistantStore((state) => state.clear);
  const send = useSendMessage();
  const intent = useSearchParams().get("intent");
  const [draft, setDraft] = useState(() =>
    intent === "buy"
      ? t("buyPrefill")
      : intent === "report"
        ? t("reportPrefill")
        : ""
  );
  const endRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view as the conversation grows.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages.length, send.isPending]);

  function ask(text: string) {
    if (send.isPending) return;
    send.mutate(text);
  }

  return (
    <div className="flex min-h-full min-w-0 flex-col gap-4 pb-24 lg:h-full lg:min-h-0 lg:pb-0">
      <DocumentTitle page="assistant" />

      <div className="flex min-h-0 flex-1 flex-col-reverse gap-4 lg:flex-row">
        <section className="flex min-h-[calc(100dvh-8rem)] min-w-0 flex-1 flex-col rounded-[20px] bg-card lg:min-h-0">
          <header className="flex items-center gap-3 border-b border-border px-5 py-4">
            <AssistantAvatar />
            <div className="min-w-0 flex-1">
              <h1 className="text-[15px] font-semibold">{t("title")}</h1>
              <p className="truncate text-xs text-muted-foreground">
                {t("subtitle")}
              </p>
            </div>
            {messages.length > 0 && (
              <Button
                variant="ghost"
                onClick={() => {
                  clear();
                  send.reset();
                }}
                className="h-9 gap-1.5 rounded-full px-3 text-xs font-semibold"
              >
                <RotateCcw size={14} aria-hidden="true" />
                {t("newChat")}
              </Button>
            )}
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 scrollbar-none md:px-6">
            {messages.length === 0 && !send.isPending ? (
              <EmptyState onStart={ask} />
            ) : (
              <MessageList
                messages={messages}
                thinking={send.isPending}
                onSuggestion={ask}
              />
            )}
            {send.isError && (
              <p
                role="alert"
                className="mt-4 text-center text-sm text-status-stop-strong"
              >
                {t("failed")}
              </p>
            )}
            <div ref={endRef} />
          </div>

          <Composer
            value={draft}
            onChange={setDraft}
            onSend={ask}
            disabled={send.isPending}
          />
        </section>
        {aside}
      </div>
    </div>
  );
}
